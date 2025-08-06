#!/bin/bash

echo "Starting Queue Display Frontend Server..."
echo
echo "Server akan berjalan di: http://localhost:8080"
echo "Backend harus berjalan di: http://localhost:8000"
echo
echo "Tekan Ctrl+C untuk menghentikan server"
echo

# Coba Python terlebih dahulu
if command -v python3 &> /dev/null; then
    echo "Menggunakan Python 3..."
    python3 -m http.server 8080
elif command -v python &> /dev/null; then
    echo "Menggunakan Python..."
    python -m http.server 8080
elif command -v php &> /dev/null; then
    echo "Menggunakan PHP..."
    php -S localhost:8080
elif command -v npx &> /dev/null; then
    echo "Menggunakan Node.js serve..."
    npx serve . -p 8080
else
    echo "Tidak ada server yang tersedia."
    echo "Silakan install Python, PHP, atau Node.js"
    read -p "Tekan Enter untuk keluar..."
fi 