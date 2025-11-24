from django.core.management.base import BaseCommand
from library.models import Author, Book
from datetime import date

class Command(BaseCommand):
    help = 'Seeds the database with initial data including complex relationships'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding data...')

        # Clear existing data
        Book.objects.all().delete()
        Author.objects.all().delete()

        self.stdout.write('Deleted existing data.')

        # --- Create Authors ---
        # Latin American Boom
        gabo = Author.objects.create(
            first_name='Gabriel',
            last_name='García Márquez',
            bio='Colombian novelist, short-story writer, screenwriter, and journalist. Nobel Prize winner.',
            birth_date=date(1927, 3, 6)
        )
        llosa = Author.objects.create(
            first_name='Mario',
            last_name='Vargas Llosa',
            bio='Peruvian writer, politician, journalist, essayist and college professor. Nobel Prize winner.',
            birth_date=date(1936, 3, 28)
        )
        cortazar = Author.objects.create(
            first_name='Julio',
            last_name='Cortázar',
            bio='Argentine novelist, short story writer, and essayist.',
            birth_date=date(1914, 8, 26)
        )
        borges = Author.objects.create(
            first_name='Jorge Luis',
            last_name='Borges',
            bio='Argentine short-story writer, essayist, poet and translator.',
            birth_date=date(1899, 8, 24)
        )

        # Fantasy / Sci-Fi
        rowling = Author.objects.create(
            first_name='J.K.',
            last_name='Rowling',
            bio='British author, philanthropist, film producer, television producer, and screenwriter.',
            birth_date=date(1965, 7, 31)
        )
        tolkien = Author.objects.create(
            first_name='J.R.R.',
            last_name='Tolkien',
            bio='English writer, poet, philologist, and academic.',
            birth_date=date(1892, 1, 3)
        )
        asimov = Author.objects.create(
            first_name='Isaac',
            last_name='Asimov',
            bio='American writer and professor of biochemistry, known for his works of science fiction and popular science.',
            birth_date=date(1920, 1, 2)
        )

        # Classic
        cervantes = Author.objects.create(
            first_name='Miguel',
            last_name='de Cervantes',
            bio='Spanish writer widely regarded as the greatest writer in the Spanish language.',
            birth_date=date(1547, 9, 29)
        )

        self.stdout.write(f'Created {Author.objects.count()} authors.')

        # --- Create Books (Authors with multiple books) ---

        # Gabriel García Márquez
        b1 = Book.objects.create(
            title='Cien años de soledad',
            description='The multi-generational story of the Buendía family, whose patriarch, José Arcadio Buendía, founds the town of Macondo.',
            publish_date=date(1967, 5, 30)
        )
        b1.authors.add(gabo)

        b2 = Book.objects.create(
            title='El amor en los tiempos del cólera',
            description='The story of Florentino Ariza and Fermina Daza.',
            publish_date=date(1985, 1, 1)
        )
        b2.authors.add(gabo)

        b3 = Book.objects.create(
            title='Crónica de una muerte anunciada',
            description='A novella that reconstructs the murder of Santiago Nasar.',
            publish_date=date(1981, 1, 1)
        )
        b3.authors.add(gabo)

        # J.K. Rowling
        b4 = Book.objects.create(
            title="Harry Potter and the Philosopher's Stone",
            description='The first novel in the Harry Potter series.',
            publish_date=date(1997, 6, 26)
        )
        b4.authors.add(rowling)

        b5 = Book.objects.create(
            title='Harry Potter and the Chamber of Secrets',
            description='The second novel in the Harry Potter series.',
            publish_date=date(1998, 7, 2)
        )
        b5.authors.add(rowling)

        # J.R.R. Tolkien
        b6 = Book.objects.create(
            title='The Hobbit',
            description='A children\'s fantasy novel.',
            publish_date=date(1937, 9, 21)
        )
        b6.authors.add(tolkien)

        b7 = Book.objects.create(
            title='The Fellowship of the Ring',
            description='The first volume of The Lord of the Rings.',
            publish_date=date(1954, 7, 29)
        )
        b7.authors.add(tolkien)

        # Jorge Luis Borges
        b8 = Book.objects.create(
            title='Ficciones',
            description='A collection of short stories.',
            publish_date=date(1944, 1, 1)
        )
        b8.authors.add(borges)

        b9 = Book.objects.create(
            title='El Aleph',
            description='A collection of short stories.',
            publish_date=date(1949, 1, 1)
        )
        b9.authors.add(borges)

        # Julio Cortázar
        b10 = Book.objects.create(
            title='Rayuela',
            description='A stream-of-consciousness novel that can be read according to two different sequences of chapters.',
            publish_date=date(1963, 6, 28)
        )
        b10.authors.add(cortazar)

        # Mario Vargas Llosa
        b11 = Book.objects.create(
            title='La ciudad y los perros',
            description='A novel set at the Leoncio Prado Military Academy.',
            publish_date=date(1963, 1, 1)
        )
        b11.authors.add(llosa)

        # Miguel de Cervantes
        b12 = Book.objects.create(
            title='Don Quijote de la Mancha',
            description='The adventures of a noble from La Mancha who reads so many chivalric romances that he loses his mind.',
            publish_date=date(1605, 1, 16)
        )
        b12.authors.add(cervantes)

        # Isaac Asimov
        b13 = Book.objects.create(
            title='Foundation',
            description='The first book in the Foundation Series.',
            publish_date=date(1951, 1, 1)
        )
        b13.authors.add(asimov)

        # --- Create Books with Multiple Authors ---

        # Anthology of Latin American Literature (Fictional compilation for demo)
        anthology = Book.objects.create(
            title='Voces del Boom Latinoamericano',
            description='A collection of essays and stories by the giants of the Latin American Boom.',
            publish_date=date(1970, 5, 15)
        )
        anthology.authors.add(gabo, llosa, cortazar)

        # Sci-Fi Collaboration (Fictional for demo purposes, or representing a collection)
        scifi_collection = Book.objects.create(
            title='Masters of Science Fiction',
            description='A collection of stories featuring Asimov and others.',
            publish_date=date(1980, 10, 10)
        )
        scifi_collection.authors.add(asimov) # We could add more sci-fi authors if we created them

        # Borges and Bioy Casares often wrote together (Bioy not created, but we can add Borges to a multi-author context if we had another)
        # Let's create a fictional debate book
        debate = Book.objects.create(
            title='Diálogos Literarios',
            description='Transcriptions of conversations between great writers.',
            publish_date=date(1965, 3, 20)
        )
        debate.authors.add(borges, llosa)

        self.stdout.write(f'Created {Book.objects.count()} books.')
        self.stdout.write(self.style.SUCCESS('Successfully seeded data with complex relationships!'))
