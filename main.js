// Do your work here...
console.log('Hello, world!');

// Key untuk localStorage
const STORAGE_KEY = 'BOOKSHELF_APPS';

// Array untuk menyimpan buku
let books = [];

// Fungsi untuk menyimpan data ke localStorage
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

// Fungsi untuk memuat data dari localStorage
function loadData() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    books = JSON.parse(data);
  }
}

// Fungsi untuk menghasilkan ID unik
function generateId() {
  return +new Date();
}

// Fungsi untuk membuat elemen buku
function createBookElement(book) {
  const bookItem = document.createElement('div');
  bookItem.setAttribute('data-bookid', book.id);
  bookItem.setAttribute('data-testid', 'bookItem');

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

  const isCompleteButton = document.createElement('button');
  isCompleteButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  isCompleteButton.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  isCompleteButton.addEventListener('click', () => toggleBookStatus(book.id));

  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.textContent = 'Hapus Buku';
  deleteButton.addEventListener('click', () => deleteBook(book.id));

  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.textContent = 'Edit Buku';
  editButton.addEventListener('click', () => editBook(book.id));

  buttonContainer.appendChild(isCompleteButton);
  buttonContainer.appendChild(deleteButton);
  buttonContainer.appendChild(editButton);

  bookItem.appendChild(title);
  bookItem.appendChild(author);
  bookItem.appendChild(year);
  bookItem.appendChild(buttonContainer);

  return bookItem;
}

// Fungsi untuk render ulang buku
function renderBooks(filteredBooks = books) {
  const incompleteList = document.getElementById('incompleteBookList');
  const completeList = document.getElementById('completeBookList');

  // Hapus semua anak
  incompleteList.innerHTML = '';
  completeList.innerHTML = '';

  filteredBooks.forEach(book => {
    const bookElement = createBookElement(book);
    if (book.isComplete) {
      completeList.appendChild(bookElement);
    } else {
      incompleteList.appendChild(bookElement);
    }
  });
}

// Fungsi untuk menambah buku
function addBook(title, author, year, isComplete) {
  const newBook = {
    id: generateId(),
    title,
    author,
    year: parseInt(year),
    isComplete
  };
  books.push(newBook);
  saveData();
  renderBooks();
}

// Fungsi untuk toggle status buku
function toggleBookStatus(bookId) {
  const book = books.find(b => b.id === bookId);
  if (book) {
    book.isComplete = !book.isComplete;
    saveData();
    renderBooks();
  }
}

// Fungsi untuk menghapus buku
function deleteBook(bookId) {
  books = books.filter(b => b.id !== bookId);
  saveData();
  renderBooks();
}

// Fungsi untuk edit buku
function editBook(bookId) {
  const book = books.find(b => b.id === bookId);
  if (book) {
    // Isi form dengan data buku
    document.getElementById('bookFormTitle').value = book.title;
    document.getElementById('bookFormAuthor').value = book.author;
    document.getElementById('bookFormYear').value = book.year;
    document.getElementById('bookFormIsComplete').checked = book.isComplete;

    // Ubah tombol submit menjadi update
    const submitButton = document.getElementById('bookFormSubmit');
    submitButton.textContent = 'Update Buku';
    submitButton.dataset.editingId = bookId;

    // Update span di tombol
    const span = submitButton.querySelector('span');
    span.textContent = book.isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
  }
}

// Fungsi untuk update buku
function updateBook(bookId, title, author, year, isComplete) {
  const book = books.find(b => b.id === bookId);
  if (book) {
    book.title = title;
    book.author = author;
    book.year = parseInt(year);
    book.isComplete = isComplete;
    saveData();
    renderBooks();
  }
}

// Fungsi untuk pencarian
function searchBooks(query) {
  if (!query) {
    renderBooks();
    return;
  }
  const filtered = books.filter(book =>
    book.title.toLowerCase().includes(query.toLowerCase())
  );
  renderBooks(filtered);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  renderBooks();

  // Form tambah buku
  const bookForm = document.getElementById('bookForm');
  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('bookFormTitle').value;
    const author = document.getElementById('bookFormAuthor').value;
    const year = document.getElementById('bookFormYear').value;
    const isComplete = document.getElementById('bookFormIsComplete').checked;

    const submitButton = document.getElementById('bookFormSubmit');
    if (submitButton.dataset.editingId) {
      // Update mode
      updateBook(parseInt(submitButton.dataset.editingId), title, author, year, isComplete);
      submitButton.textContent = 'Masukkan Buku ke rak <span>Belum selesai dibaca</span>';
      delete submitButton.dataset.editingId;
    } else {
      // Add mode
      addBook(title, author, year, isComplete);
    }

    // Reset form
    bookForm.reset();
  });

  // Form pencarian
  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = document.getElementById('searchBookTitle').value;
    searchBooks(query);
  });

  // Reset pencarian saat input kosong
  document.getElementById('searchBookTitle').addEventListener('input', (e) => {
    if (!e.target.value) {
      renderBooks();
    }
  });
});
