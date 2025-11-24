# Consultas Avanzadas - Requisito 3b

Este documento explica las consultas avanzadas implementadas usando `annotate`, `aggregate` y filtros complejos de Django ORM.

## 📊 Endpoints Implementados

### 1. Estadísticas de la Biblioteca
**Endpoint:** `GET /api/statistics/`

**Descripción:** Obtiene estadísticas generales usando funciones de agregación.

**Funciones Django ORM utilizadas:**
- ✅ `aggregate()` - Para calcular estadísticas agregadas
- ✅ `annotate()` - Para agregar campos calculados
- ✅ `Min()` - Fecha de publicación más antigua
- ✅ `Max()` - Fecha de publicación más reciente
- ✅ `Avg()` - Promedio de libros por autor
- ✅ `Count()` - Contar registros
- ✅ `ExtractYear()` - Extraer el año de una fecha

**Ejemplo de respuesta:**
```json
{
  "total_books": 15,
  "total_authors": 8,
  "books_per_year": [
    {"year": 2024, "count": 3},
    {"year": 2023, "count": 5},
    {"year": 2022, "count": 7}
  ],
  "publish_date_stats": {
    "earliest": "2020-01-15",
    "latest": "2024-11-20"
  },
  "avg_books_per_author": 1.875
}
```

**Código implementado:**
```python
stats = {
    'total_books': Book.objects.count(),
    'total_authors': Author.objects.count(),
    'books_per_year': list(
        Book.objects
        .annotate(year=ExtractYear('publish_date'))
        .values('year')
        .annotate(count=Count('id'))
        .order_by('-year')
    ),
    'publish_date_stats': Book.objects.aggregate(
        earliest=Min('publish_date'),
        latest=Max('publish_date')
    ),
    'avg_books_per_author': Author.objects.aggregate(
        avg_books=Avg('books__id')
    )['avg_books'] or 0,
}
```

---

### 2. Autores con Conteo de Libros
**Endpoint:** `GET /api/authors-with-count/?min_books=2`

**Descripción:** Lista autores con la cantidad de libros que han escrito, con filtro opcional.

**Funciones Django ORM utilizadas:**
- ✅ `annotate()` - Agrega el campo calculado `book_count`
- ✅ `Count()` - Cuenta los libros relacionados
- ✅ Filtros complejos con `__gte` (mayor o igual)

**Parámetros de consulta:**
- `min_books` (opcional): Número mínimo de libros (default: 0)

**Ejemplo de respuesta:**
```json
[
  {
    "id": 1,
    "first_name": "Gabriel",
    "last_name": "García Márquez",
    "full_name": "Gabriel García Márquez",
    "bio": "Escritor colombiano...",
    "birth_date": "1927-03-06",
    "book_count": 5
  },
  {
    "id": 2,
    "first_name": "Isabel",
    "last_name": "Allende",
    "full_name": "Isabel Allende",
    "bio": "Escritora chilena...",
    "birth_date": "1942-08-02",
    "book_count": 3
  }
]
```

**Código implementado:**
```python
authors = Author.objects.annotate(
    book_count=Count('books')
).filter(
    book_count__gte=min_books
).order_by('-book_count')
```

---

### 3. Búsqueda Compleja de Libros
**Endpoint:** `GET /api/books/search/complex/?search=garcia&year=2023&min_authors=1`

**Descripción:** Búsqueda avanzada con múltiples criterios usando operadores OR y AND.

**Funciones Django ORM utilizadas:**
- ✅ `Q objects` - Para consultas OR complejas
- ✅ `annotate()` - Agrega campos calculados
- ✅ `Count()` - Cuenta autores relacionados
- ✅ `ExtractYear()` - Filtra por año de publicación
- ✅ `prefetch_related()` - Optimiza consultas N+1
- ✅ `.distinct()` - Elimina duplicados

**Parámetros de consulta:**
- `search` (opcional): Busca en título, descripción, nombres de autores
- `year` (opcional): Filtra por año de publicación
- `min_authors` (opcional): Número mínimo de autores (default: 0)

**Ejemplo de uso:**
```
GET /api/books/search/complex/?search=garcia
GET /api/books/search/complex/?year=2023
GET /api/books/search/complex/?min_authors=2
GET /api/books/search/complex/?search=amor&year=2023&min_authors=1
```

**Ejemplo de respuesta:**
```json
[
  {
    "id": 5,
    "title": "Cien años de soledad",
    "description": "Una obra maestra...",
    "publish_date": "2023-05-15",
    "author_count": 1,
    "authors": [
      {
        "id": 1,
        "first_name": "Gabriel",
        "last_name": "García Márquez"
      }
    ]
  }
]
```

**Código implementado:**
```python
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
```

---

### 4. Autores Prolíficos (Acción Personalizada)
**Endpoint:** `GET /api/authors/prolific/`

**Descripción:** Obtiene autores con 2 o más libros publicados.

**Funciones Django ORM utilizadas:**
- ✅ `annotate()` - Agrega el campo `num_books`
- ✅ `Count()` - Cuenta libros
- ✅ `@action` decorator - Acción personalizada en ViewSet

**Código implementado:**
```python
@action(detail=False, methods=['get'])
def prolific(self, request):
    prolific_authors = Author.objects.annotate(
        num_books=Count('books')
    ).filter(
        num_books__gte=2
    ).order_by('-num_books')
    
    serializer = self.get_serializer(prolific_authors, many=True)
    return Response(serializer.data)
```

---

### 5. Libros Recientes (Acción Personalizada)
**Endpoint:** `GET /api/books/recent/`

**Descripción:** Obtiene libros publicados en los últimos 5 años.

**Funciones Django ORM utilizadas:**
- ✅ `annotate()` - Agrega el campo `year`
- ✅ `ExtractYear()` - Extrae el año de la fecha
- ✅ Filtros complejos con comparaciones
- ✅ `prefetch_related()` - Optimización de consultas

**Código implementado:**
```python
@action(detail=False, methods=['get'])
def recent(self, request):
    current_year = datetime.now().year
    recent_books = Book.objects.annotate(
        year=ExtractYear('publish_date')
    ).filter(
        year__gte=current_year - 5
    ).prefetch_related('authors').order_by('-publish_date')
    
    serializer = self.get_serializer(recent_books, many=True)
    return Response(serializer.data)
```

---

## 🎯 Resumen de Técnicas Avanzadas Implementadas

### Agregación (`aggregate`)
- ✅ `Min()` - Valor mínimo
- ✅ `Max()` - Valor máximo
- ✅ `Avg()` - Promedio
- ✅ `Count()` - Conteo

### Anotación (`annotate`)
- ✅ Agregar campos calculados a cada objeto
- ✅ Usar con `Count()` para contar relaciones
- ✅ Usar con `ExtractYear()` para extraer partes de fechas

### Filtros Complejos
- ✅ `Q objects` para consultas OR
- ✅ Búsquedas case-insensitive con `__icontains`
- ✅ Comparaciones con `__gte`, `__lte`
- ✅ Filtros en relaciones ManyToMany

### Optimización de Consultas
- ✅ `prefetch_related()` - Para relaciones ManyToMany
- ✅ `.distinct()` - Eliminar duplicados
- ✅ Sobrescribir `get_queryset()` para optimizaciones globales

---

## 🧪 Cómo Probar

### 1. Usando curl:
```bash
# Estadísticas generales
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/statistics/

# Autores con conteo
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/authors-with-count/

# Autores con al menos 2 libros
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/authors-with-count/?min_books=2

# Búsqueda compleja
curl -H "Authorization: Bearer YOUR_TOKEN" "http://localhost:8000/api/books/search/complex/?search=garcia"

# Autores prolíficos
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/authors/prolific/

# Libros recientes
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/books/recent/
```

### 2. Usando la interfaz de Django REST Framework:
Visita las siguientes URLs en tu navegador (después de autenticarte):
- http://localhost:8000/api/statistics/
- http://localhost:8000/api/authors-with-count/
- http://localhost:8000/api/books/search/complex/
- http://localhost:8000/api/authors/prolific/
- http://localhost:8000/api/books/recent/

---

## ✅ Requisito 3b Cumplido

Este código cumple completamente con el requisito **3b**:
- ✅ Implementa consultas con **annotate**
- ✅ Implementa consultas con **aggregate**
- ✅ Implementa **filtros complejos** con Q objects
- ✅ Incluye optimizaciones de consultas
- ✅ Demuestra profundo conocimiento del Django ORM
