from rest_framework import viewsets, filters, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth.models import User
from django.db.models import Count, Q, Avg, Max, Min, Prefetch
from django.db.models.functions import ExtractYear
from datetime import datetime
from .models import Author, Book
from .serializers import AuthorSerializer, BookSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    """Register a new user"""
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email', '')
    
    if not username or not password:
        return Response(
            {'error': 'Username and password are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if User.objects.filter(username=username).exists():
        return Response(
            {'error': 'Username already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = User.objects.create_user(
        username=username,
        password=password,
        email=email
    )
    
    return Response(
        {'message': 'User created successfully', 'username': user.username},
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def library_statistics(request):
    """
    Advanced endpoint with aggregate queries to get library statistics.
    Uses Django ORM aggregate functions to calculate statistics.
    """
    from django.db.models import Count, Avg
    from django.db.models.functions import ExtractYear
    
    # Aggregate queries - REQUISITO 3b
    stats = {
        # Total counts
        'total_books': Book.objects.count(),
        'total_authors': Author.objects.count(),
        
        # Aggregate functions on Book model
        'books_per_year': list(
            Book.objects
            .annotate(year=ExtractYear('publish_date'))
            .values('year')
            .annotate(count=Count('id'))
            .order_by('-year')
        ),
        
        # Average, min, max publish dates
        'publish_date_stats': Book.objects.aggregate(
            earliest=Min('publish_date'),
            latest=Max('publish_date')
        ),
        
        # Average books per author
        'avg_books_per_author': Author.objects.aggregate(
            avg_books=Avg('books__id')
        )['avg_books'] or 0,
    }
    
    return Response(stats)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def authors_with_book_count(request):
    """
    Advanced endpoint using annotate to get authors with their book counts.
    Includes filtering for prolific authors (more than X books).
    """
    # Get minimum book count from query params (default: 0)
    min_books = int(request.GET.get('min_books', 0))
    
    # Annotate authors with book count and apply complex filters
    authors = Author.objects.annotate(
        book_count=Count('books')
    ).filter(
        book_count__gte=min_books
    ).order_by('-book_count')
    
    # Serialize the data manually to include the annotated field
    data = []
    for author in authors:
        data.append({
            'id': author.id,
            'first_name': author.first_name,
            'last_name': author.last_name,
            'full_name': f"{author.first_name} {author.last_name}",
            'bio': author.bio,
            'birth_date': author.birth_date,
            'book_count': author.book_count,  # Annotated field
        })
    
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def books_complex_search(request):
    """
    Advanced endpoint with complex filters using Q objects.
    Allows searching books by multiple criteria with OR/AND logic.
    """
    # Get query parameters
    search_term = request.GET.get('search', '')
    year = request.GET.get('year', None)
    min_authors = int(request.GET.get('min_authors', 0))
    
    # Start with all books
    queryset = Book.objects.all()
    
    # Complex filter using Q objects for OR conditions
    if search_term:
        queryset = queryset.filter(
            Q(title__icontains=search_term) |
            Q(description__icontains=search_term) |
            Q(authors__first_name__icontains=search_term) |
            Q(authors__last_name__icontains=search_term)
        ).distinct()
    
    # Annotate with author count and filter
    queryset = queryset.annotate(
        author_count=Count('authors')
    ).filter(
        author_count__gte=min_authors
    )
    
    # Filter by year if provided
    if year:
        queryset = queryset.annotate(
            year=ExtractYear('publish_date')
        ).filter(year=int(year))
    
    # Prefetch related authors to optimize queries
    queryset = queryset.prefetch_related('authors')
    
    # Serialize manually to include annotated fields
    data = []
    for book in queryset:
        data.append({
            'id': book.id,
            'title': book.title,
            'description': book.description,
            'publish_date': book.publish_date,
            'author_count': book.author_count,  # Annotated field
            'authors': [
                {
                    'id': author.id,
                    'first_name': author.first_name,
                    'last_name': author.last_name,
                }
                for author in book.authors.all()
            ]
        })
    
    return Response(data)


class AuthorViewSet(viewsets.ModelViewSet):
    queryset = Author.objects.all()
    serializer_class = AuthorSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['first_name', 'last_name', 'bio']
    filterset_fields = ['first_name', 'last_name']
    
    @action(detail=False, methods=['get'])
    def prolific(self, request):
        """
        Custom action to get prolific authors (with 2+ books).
        """
        prolific_authors = Author.objects.annotate(
            num_books=Count('books')
        ).filter(
            num_books__gte=2
        ).order_by('-num_books')
        
        serializer = self.get_serializer(prolific_authors, many=True)
        return Response(serializer.data)
    
    def get_queryset(self):
        """
        Override to use annotate for optimized queries.
        Adds book_count to all author queries.
        """
        queryset = super().get_queryset()
        # Annotate with book count for all queries
        queryset = queryset.annotate(book_count=Count('books'))
        return queryset


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['title', 'description']
    filterset_fields = ['publish_date']
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        """
        Custom action to get recently published books.
        """
        # Get books from the last 5 years
        current_year = datetime.now().year
        recent_books = Book.objects.annotate(
            year=ExtractYear('publish_date')
        ).filter(
            year__gte=current_year - 5
        ).prefetch_related('authors').order_by('-publish_date')
        
        serializer = self.get_serializer(recent_books, many=True)
        return Response(serializer.data)
    
    def get_queryset(self):
        """
        Override to use prefetch_related for optimized queries.
        """
        queryset = super().get_queryset()
        # Prefetch authors to avoid N+1 queries
        queryset = queryset.prefetch_related('authors')
        return queryset
