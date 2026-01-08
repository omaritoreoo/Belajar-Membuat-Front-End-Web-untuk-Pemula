document.addEventListener('DOMContentLoaded', () => {
    const BOOK_SHELF_KEY = 'app_book_shelf';
    const bookForm = document.getElementById('bookForm');
    const searchForm = document.getElementById('searchBook');
    const incompleteBookList = document.getElementById('incompleteBookList');
    const completeBookList = document.getElementById('completeBookList');
    const submitButtonSpan = document.querySelector('#bookFormSubmit span');

    if (!isStorageExist()) {
        alert('Browser tidak mendukung Local Storage. Aplikasi tidak dapat berjalan optimal.');
        return;
    }

    loadDataFromStorage();


    bookForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const isEditMode = bookForm.dataset.isEdit === 'true';

        if (isEditMode) {
            updateBookData();
        } else {
            addBook();
        }
    });

    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const query = document.getElementById('searchBookTitle').value.toLowerCase();
        searchBooks(query);
    });

    document.addEventListener('click', (event) => {
        const target = event.target;
        const bookItem = target.closest('[data-testid="bookItem"]');

        if (!bookItem) return;

        const bookId = bookItem.dataset.bookid; // Corrected: using bookid (all lowercase)

        if (target.dataset.testid === 'bookItemIsCompleteButton') {
            toggleBookStatus(bookId);
        } else if (target.dataset.testid === 'bookItemDeleteButton') {
            deleteBook(bookId);
        } else if (target.dataset.testid === 'bookItemEditButton') { // Added event listener for Edit button
            editBook(bookId);
        }
    });


    function generateId() {
        return Date.now().toString();
    }


    function addBook() {
        const title = document.getElementById('bookFormTitle').value;
        const author = document.getElementById('bookFormAuthor').value; // Corrected: 'Author'
        const year = document.getElementById('bookFormYear').value;
        const isComplete = document.getElementById('bookFormIsComplete').checked;
        const id = generateId();

        const newBook = {
            id: id,
            title: title,
            author: author,
            year: parseInt(year),
            isComplete: isComplete,
        };

        const books = getBooks();
        books.push(newBook);
        saveBooks(books);
        bookForm.reset();
        submitButtonSpan.textContent = 'Masukkan Buku ke rak Belum selesai dibaca'; // Corrected text and variable name
        alert('Buku berhasil ditambahkan.');
    }


    function toggleBookStatus(bookId) {
        const books = getBooks();
        const bookIndex = books.findIndex(book => book.id === bookId);

        if (bookIndex !== -1) {
            books[bookIndex].isComplete = !books[bookIndex].isComplete;
            saveBooks(books);
            alert('Status buku berhasil diubah.');
        }
    }


    function deleteBook(bookId) {
        if (confirm('Apakah Anda yakin ingin menghapus buku ini?')) {
            const books = getBooks();
            const newBooks = books.filter(book => book.id !== bookId);
            saveBooks(newBooks);
            alert('Buku berhasil dihapus.');
        }
    }

 
    function editBook(bookId) {
        const books = getBooks();
        const bookToEdit = books.find(book => book.id === bookId);

        if (bookToEdit) {
            document.getElementById('bookFormTitle').value = bookToEdit.title;
            document.getElementById('bookFormAuthor').value = bookToEdit.author;
            document.getElementById('bookFormYear').value = bookToEdit.year;
            document.getElementById('bookFormIsComplete').checked = bookToEdit.isComplete;

            submitButtonSpan.textContent = 'Edit Buku'; // Corrected variable name
            bookForm.dataset.isEdit = 'true';
            bookForm.dataset.editId = bookToEdit.id;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

  
    function updateBookData() {
        const editId = bookForm.dataset.editId;
        const books = getBooks();
        const bookIndex = books.findIndex(book => book.id === editId);

        if (bookIndex !== -1) {
            books[bookIndex].title = document.getElementById('bookFormTitle').value;
            books[bookIndex].author = document.getElementById('bookFormAuthor').value;
            books[bookIndex].year = parseInt(document.getElementById('bookFormYear').value);
            books[bookIndex].isComplete = document.getElementById('bookFormIsComplete').checked;

            saveBooks(books);
            bookForm.reset();

            delete bookForm.dataset.isEdit;
            delete bookForm.dataset.editId;

            submitButtonSpan.textContent = 'Masukkan Buku ke rak Belum selesai dibaca'; // Corrected variable name and text
            alert('Data buku berhasil diubah.');
        }
    }

 
    function searchBooks(query) {
        const books = getBooks();
        const filteredBooks = books.filter(book => book.title.toLowerCase().includes(query));
        renderBooks(filteredBooks);
    }

  
    function isStorageExist() {
        return typeof(Storage) !== 'undefined';
    }


    function getBooks() {
        return JSON.parse(localStorage.getItem(BOOK_SHELF_KEY)) || [];
    }

   
    function saveBooks(books) {
        localStorage.setItem(BOOK_SHELF_KEY, JSON.stringify(books));
        renderBooks(books);
    }

  
    function loadDataFromStorage() {
        const books = getBooks();
        renderBooks(books);
    }

  
    function renderBooks(books) {
        incompleteBookList.innerHTML = '';
        completeBookList.innerHTML = '';

        for (const book of books) {
            const bookElement = createBookElement(book);
            if (book.isComplete) {
                completeBookList.appendChild(bookElement);
            } else {
                incompleteBookList.appendChild(bookElement);
            }
        }
    }

    
    function createBookElement(book) {
        const article = document.createElement('div');
        article.setAttribute('data-bookid', book.id);
        article.setAttribute('data-testid', 'bookItem');

        const title = document.createElement('h3');
        title.setAttribute('data-testid', 'bookItemTitle');
        title.textContent = book.title;

        const author = document.createElement('p');
        author.setAttribute('data-testid', 'bookItemAuthor');
        author.textContent = `Penulis: ${book.author}`;

        const year = document.createElement('p');
        year.setAttribute('data-testid', 'bookItemYear');
        year.textContent = `Tahun: ${book.year}`;

        const buttonContainer = document.createElement('div');

        const toggleButton = document.createElement('button');
        toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
        toggleButton.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca'; // Corrected text

        const deleteButton = document.createElement('button');
        deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
        deleteButton.textContent = 'Hapus Buku';

        const editButton = document.createElement('button');
        editButton.setAttribute('data-testid', 'bookItemEditButton');
        editButton.textContent = 'Edit Buku'; // Corrected text

        buttonContainer.append(toggleButton, deleteButton, editButton);
        article.append(title, author, year, buttonContainer);

        return article;
    }
});