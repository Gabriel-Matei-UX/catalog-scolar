# 📚 Catalog Școlar

## Descriere

Aplicație web dezvoltată în Angular pentru gestionarea unui catalog școlar, care acoperă interacțiunea dintre admin, profesori și părinți.

Am pornit de la ideea de a simula un sistem real folosit într-o școală, unde fiecare tip de utilizator are acces la funcționalități diferite.

### 🧠 Ce face aplicația

Aplicația gestionează:

    elevi
    profesori
    materii
    note
    părinți

și oferă acces diferențiat în funcție de rol.

### 👥 Tipuri de utilizatori

Admin

    gestionează elevii și materiile
    alocă profesori la materii
    adaugă părinți

Profesor

    poate adăuga note pentru elevi

Părinte

    poate vizualiza notele copilului

### ⚙️ Tehnologii folosite

    Angular (standalone components)
    SCSS
    JSON Server (pentru simulare backend)
    Angular Dev Server

### 🧩 Cum este structurată aplicația

Aplicația este împărțită în componente separate, fiecare responsabilă pentru o zonă clară (login, dashboard, administrare, afișare date).

Fluxul de date este gestionat între componente folosind mecanisme specifice Angular, iar interfața se schimbă în funcție de rolul utilizatorului autentificat.

### 🚀 Ce am urmărit în acest proiect

    organizarea clară a componentelor
    separarea responsabilităților
    gestionarea diferitelor tipuri de utilizatori
    afișarea condiționată a datelor
    simularea unui flux real de aplicație

## 🛠️ Development server

Rulare proiect

    npm install
    npm start

Accesează 
    `http://localhost:4200/`

Start JSON Server local

    npx json-server --watch db.json --port 3002

Accesează 
    `http://localhost:3002/users`,
    `http://localhost:3002/subjects`,
    `http://localhost:3002/students`,
    `http://localhost:3002/allocations`,
    `http://localhost:3002/grades`.

## 🔐 Date de test

Admin

    email: admin@catalog.ro
    parolă: admin123

Profesor

    cont creat din aplicație

Părinte

    adăugat din zona de admin

## Observații

Proiectul a fost dezvoltat pornind de la o idee proprie, folosind AI ca suport pentru implementare și accelerarea dezvoltării.
Pe parcurs, am testat fiecare componentă, am identificat și corectat buguri și am ajustat logica aplicației pentru a obține comportamentul dorit.
