from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AuthorViewSet, 
    BookViewSet,
    library_statistics,
    authors_with_book_count,
    books_complex_search
)

router = DefaultRouter()
router.register(r'authors', AuthorViewSet)
router.register(r'books', BookViewSet)

urlpatterns = [
    path('', include(router.urls)),
    # Advanced query endpoints - REQUISITO 3b
    path('statistics/', library_statistics, name='library-statistics'),
    path('authors-with-count/', authors_with_book_count, name='authors-with-count'),
    path('books/search/complex/', books_complex_search, name='books-complex-search'),
]
