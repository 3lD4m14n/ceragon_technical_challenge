from rest_framework import serializers
from .models import Author, Book

class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Author
        fields = '__all__'

class BookSerializer(serializers.ModelSerializer):
    authors = serializers.PrimaryKeyRelatedField(queryset=Author.objects.all(), many=True)
    author_details = AuthorSerializer(source='authors', many=True, read_only=True)

    class Meta:
        model = Book
        fields = ['id', 'title', 'description', 'publish_date', 'authors', 'author_details']
