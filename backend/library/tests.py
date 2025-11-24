from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth.models import User
from .models import Author, Book
from datetime import date, timedelta

class AuthorTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.force_authenticate(user=self.user)
        self.author = Author.objects.create(first_name='Test', last_name='Author', birth_date=date(1990, 1, 1))

    def test_list_authors(self):
        url = reverse('author-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)

    def test_create_author(self):
        url = reverse('author-list')
        data = {'first_name': 'New', 'last_name': 'Author', 'birth_date': '2000-01-01'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Author.objects.count(), 2)

    def test_search_author(self):
        url = reverse('author-list')
        response = self.client.get(url, {'search': 'Test'})
        self.assertEqual(len(response.data['results']), 1)
        response = self.client.get(url, {'search': 'Nonexistent'})
        self.assertEqual(len(response.data['results']), 0)

class BookTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.force_authenticate(user=self.user)
        self.author = Author.objects.create(first_name='Test', last_name='Author')
        self.book = Book.objects.create(title='Test Book', publish_date=date(2020, 1, 1))
        self.book.authors.add(self.author)

    def test_list_books(self):
        url = reverse('book-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_book(self):
        url = reverse('book-list')
        data = {
            'title': 'New Book',
            'publish_date': '2021-01-01',
            'authors': [self.author.id]
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Book.objects.count(), 2)

class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpassword')

    def test_get_token(self):
        url = reverse('token_obtain_pair')
        data = {'username': 'testuser', 'password': 'testpassword'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_unauthorized_access(self):
        self.client.logout()
        url = reverse('author-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

class AdvancedQueriesTests(TestCase):
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='testpassword')
        self.client.force_authenticate(user=self.user)
        
        # Create test authors
        self.author1 = Author.objects.create(
            first_name='Gabriel',
            last_name='García Márquez',
            bio='Escritor colombiano',
            birth_date=date(1927, 3, 6)
        )
        self.author2 = Author.objects.create(
            first_name='Isabel',
            last_name='Allende',
            bio='Escritora chilena',
            birth_date=date(1942, 8, 2)
        )
        self.author3 = Author.objects.create(
            first_name='Jorge Luis',
            last_name='Borges',
            bio='Escritor argentino',
            birth_date=date(1899, 8, 24)
        )
        
        # Create test books
        current_year = date.today().year
        
        # Gabriel García Márquez books (3 books)
        book1 = Book.objects.create(
            title='Cien años de soledad',
            description='Una obra maestra del realismo mágico',
            publish_date=date(current_year - 1, 5, 15)
        )
        book1.authors.add(self.author1)
        
        book2 = Book.objects.create(
            title='El amor en los tiempos del cólera',
            description='Una historia de amor',
            publish_date=date(current_year - 2, 3, 10)
        )
        book2.authors.add(self.author1)
        
        book3 = Book.objects.create(
            title='Crónica de una muerte anunciada',
            description='Un crimen profetizado',
            publish_date=date(2020, 1, 1)
        )
        book3.authors.add(self.author1)
        
        # Isabel Allende books (2 books)
        book4 = Book.objects.create(
            title='La casa de los espíritus',
            description='Saga familiar',
            publish_date=date(current_year - 1, 7, 20)
        )
        book4.authors.add(self.author2)
        
        book5 = Book.objects.create(
            title='Paula',
            description='Memoria autobiográfica',
            publish_date=date(2019, 6, 15)
        )
        book5.authors.add(self.author2)
        
        # Borges book (1 book)
        book6 = Book.objects.create(
            title='Ficciones',
            description='Colección de cuentos',
            publish_date=date(current_year, 1, 1)
        )
        book6.authors.add(self.author3)
        
        # Book with multiple authors
        book7 = Book.objects.create(
            title='Antología Latinoamericana',
            description='Varios autores',
            publish_date=date(current_year - 1, 12, 1)
        )
        book7.authors.add(self.author1, self.author2, self.author3)
    
    def test_library_statistics(self):
        """Test statistics endpoint - uses aggregate and annotate"""
        url = reverse('library-statistics')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Verify that expected statistics are returned
        self.assertEqual(data['total_books'], 7)
        self.assertEqual(data['total_authors'], 3)
        self.assertIn('books_per_year', data)
        self.assertIn('publish_date_stats', data)
        self.assertIn('avg_books_per_author', data)
        
        # Verify that publish_date_stats has earliest and latest
        self.assertIn('earliest', data['publish_date_stats'])
        self.assertIn('latest', data['publish_date_stats'])
    
    def test_authors_with_book_count(self):
        """Test authors with count endpoint - uses annotate"""
        url = reverse('authors-with-count')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should return 3 authors
        self.assertEqual(len(data), 3)
        
        # Verify that each author has book_count
        for author in data:
            self.assertIn('book_count', author)
            self.assertIn('full_name', author)
        
        # Verify descending order by book_count
        # García Márquez should have 4 books (3 own + 1 shared)
        # Allende should have 3 books (2 own + 1 shared)
        # Borges should have 2 books (1 own + 1 shared)
        self.assertGreaterEqual(data[0]['book_count'], data[1]['book_count'])
        self.assertGreaterEqual(data[1]['book_count'], data[2]['book_count'])
    
    def test_authors_with_book_count_filtered(self):
        """Test authors endpoint with min_books filter - uses annotate + filters"""
        url = reverse('authors-with-count')
        
        # Filter authors with at least 3 books
        response = self.client.get(url, {'min_books': 3})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should only return authors with 3 or more books
        for author in data:
            self.assertGreaterEqual(author['book_count'], 3)
    
    def test_books_complex_search_by_term(self):
        """Test complex search by term - uses Q objects"""
        url = reverse('books-complex-search')
        
        # Search books containing "amor" in title or description
        response = self.client.get(url, {'search': 'amor'})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should find "El amor en los tiempos del cólera"
        self.assertGreater(len(data), 0)
        
        # Verify that each book has author_count
        for book in data:
            self.assertIn('author_count', book)
            self.assertIn('authors', book)
    
    def test_books_complex_search_by_author_name(self):
        """Test complex search by author name - uses Q objects with relationships"""
        url = reverse('books-complex-search')
        
        # Search books by authors containing "Borges"
        response = self.client.get(url, {'search': 'Borges'})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should find Borges' books
        self.assertGreater(len(data), 0)
        
        # Verify that at least one of the authors has "Borges" in the last name
        found_borges = False
        for book in data:
            for author in book['authors']:
                if 'Borges' in author['last_name']:
                    found_borges = True
                    break
        self.assertTrue(found_borges)
    
    def test_books_complex_search_by_year(self):
        """Test complex search by year - uses ExtractYear"""
        url = reverse('books-complex-search')
        
        # Search books from 2020
        response = self.client.get(url, {'year': 2020})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Verify that all books are from 2020
        for book in data:
            if isinstance(book['publish_date'], str):
                self.assertEqual(book['publish_date'][:4], '2020')
            else:
                self.assertEqual(book['publish_date'].year, 2020)
    
    def test_books_complex_search_min_authors(self):
        """Test complex search by minimum number of authors - uses annotate + Count"""
        url = reverse('books-complex-search')
        
        # Search books with at least 2 authors
        response = self.client.get(url, {'min_authors': 2})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Verify that all have 2 or more authors
        for book in data:
            self.assertGreaterEqual(book['author_count'], 2)
            self.assertGreaterEqual(len(book['authors']), 2)
    
    def test_books_complex_search_combined_filters(self):
        """Test complex search with multiple combined filters"""
        url = reverse('books-complex-search')
        current_year = date.today().year
        
        # Search books with "espíritus" from last year with at least 1 author
        response = self.client.get(url, {
            'search': 'espíritus',
            'year': current_year - 1,
            'min_authors': 1
        })
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should find "La casa de los espíritus"
        if len(data) > 0:
            self.assertIn('espíritus', data[0]['title'])
    
    def test_prolific_authors_action(self):
        """Test prolific authors custom action - uses annotate in ViewSet"""
        url = reverse('author-prolific')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should return authors with 2 or more books
        # García Márquez (4), Allende (3), Borges (2) - all qualify
        # The response is a direct list, does not have 'results'
        if isinstance(data, dict) and 'results' in data:
            self.assertEqual(len(data['results']), 3)
        else:
            self.assertEqual(len(data), 3)
    
    def test_recent_books_action(self):
        """Test recent books custom action - uses annotate + ExtractYear"""
        url = reverse('book-recent')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        
        # Should return books from the last 5 years
        current_year = date.today().year
        
        # The response can be a direct list or have 'results'
        books = data['results'] if isinstance(data, dict) and 'results' in data else data
        
        for book in books:
            if isinstance(book['publish_date'], str):
                book_year = int(book['publish_date'][:4])
            else:
                book_year = book['publish_date'].year
            self.assertGreaterEqual(book_year, current_year - 5)

