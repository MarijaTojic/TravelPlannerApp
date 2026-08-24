# ✈️ TravelPlanner – Aplikacija za planiranje putovanja

> **Predmet:** Primena veb programiranja u infrastrukturnim sistemima
> **Tema:** Razvoj web aplikacije za planiranje putovanja

---

## Arhitektura

```
┌─────────────────────────────────────────────────────────┐
│           React Frontend (Vite, port 5173)              │
└────────┬────────────────┬─────────────────┬─────────────┘
         ▼                ▼                 ▼
┌──────────────┐ ┌──────────────────┐ ┌───────────────┐
│  UserService │ │TravelPlanService │ │ BudgetService │
│  port 5001   │ │    port 5002     │ │   port 5003   │
│  (stateless) │ │   (stateless)    │ │  (stateful)   │
└──────┬───────┘ └────────┬─────────┘ └───────┬───────┘
       ▼                  ▼                   ▼
┌──────────────┐ ┌──────────────────┐ ┌───────────────┐
│   UserDb     │ │    TravelDb      │ │   BudgetDb    │
│  SQL Server  │ │   SQL Server     │ │  SQL Server   │
└──────────────┘ └──────────────────┘ └───────────────┘
```

- **UserService** – registracija, logovanje (JWT), uloge, administracija naloga
- **TravelPlanService** – planovi putovanja, destinacije, aktivnosti, checklist, dijeljenje (QR, VIEW/EDIT tokeni)
- **BudgetService** – troškovi i obračun budžeta; stateful keš obračuna (Service Fabric Reliable Collections)

Svaki servis ima **sopstvenu bazu podataka** (database-per-service obrazac): UserService → UserDb, TravelPlanService → TravelDb, BudgetService → BudgetDb. Servisi ne dele tabele niti pristupaju tuđim bazama; jedina veza među podacima različitih servisa su logički ključevi (npr. `TravelPlanId` u troškovima). Frontend nikada ne pristupa bazi direktno.

## Preduslovi

- Node.js 18+
- .NET 8 SDK
- SQL Server (lokalna instanca, npr. SQLEXPRESS)
- `dotnet-ef` alat (samo za rad sa migracijama): `dotnet tool install --global dotnet-ef`

## Pokretanje sistema

### Korak 1 – Konfiguracija (appsettings.json u svakom servisu)

U svakom od tri servisa proveriti `appsettings.json` — connection string pokazuje na **bazu tog servisa**:

| Servis | Database u connection stringu |
|---|---|
| UserService | `UserDb` |
| TravelPlanService | `TravelDb` |
| BudgetService | `BudgetDb` |

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=UserDb;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Secret": "TravelPlannerSuperSecretKey2024!!XYZ",
    "Issuer": "TravelPlannerAPI",
    "Audience": "TravelPlannerClient"
  }
}
```

> ⚠️ JWT vrednosti (Secret, Issuer, Audience) **moraju biti identične u sva tri servisa** — UserService tokene izdaje, a ostala dva ih samostalno validiraju (potpis + istek).

### Korak 2 – Baza podataka (EF Core migracije)

Baza nastaje automatski pri prvom pokretanju servisa – svaki servis pri startu izvršava svoje EF Core migracije (`Database.Migrate()`), uključujući seed admin naloga.

Ručno izvršavanje migracija (opciono):

```bash
cd backend/UserService && dotnet ef database update
cd backend/TravelPlanService && dotnet ef database update
cd backend/BudgetService && dotnet ef database update
```

### Korak 3 – Pokretanje servisa (3 terminala)

```bash
# Terminal 1
cd backend/UserService && dotnet run --urls="http://localhost:5001"

# Terminal 2
cd backend/TravelPlanService && dotnet run --urls="http://localhost:5002"

# Terminal 3
cd backend/BudgetService && dotnet run --urls="http://localhost:5003"
```

Swagger UI je dostupan na `/swagger` svakog servisa (samo u Development okruženju).

### Korak 4 – Frontend

```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

**.env fajl** (u `frontend/` folderu):

```env
VITE_USER_SERVICE_URL=http://localhost:5001
VITE_TRAVEL_SERVICE_URL=http://localhost:5002
VITE_BUDGET_SERVICE_URL=http://localhost:5003
```

> Frontend je Vite aplikacija — env promenljive moraju imati `VITE_` prefiks i čitaju se preko `import.meta.env`.

## Pristupni podaci

| Uloga | Email | Lozinka |
|---|---|---|
| Admin (seed) | `admin@travelplanner.com` | `Admin123!` |
| Korisnik | registracija kroz aplikaciju | — |

## Funkcionalnosti

- Registracija i logovanje – JWT autentifikacija, BCrypt heširanje lozinki, zaštita od user enumeration
- Uloge: **korisnik** i **admin** (admin: pregled i deaktivacija korisničkih naloga)
- CRUD planovi putovanja – validacija datuma (kraj posle početka) i nenegativnog budžeta na backendu
- CRUD destinacije (validacija datuma dolaska/odlaska)
- CRUD aktivnosti sa statusima (planirano / rezervisano / završeno / otkazano) i pregledom grupisanim po danima
- Evidencija troškova po kategorijama + automatski obračun ukupno / preostalo / po kategoriji
- Packing lista (checklist) sa označavanjem stavki
- **Dijeljenje plana** – link + QR kod; VIEW pristup bez prijave, EDIT izmene zahtevaju prijavu; backend validira share token (postojanje, istek, tip) pri svakom zahtevu
- Kaskadno brisanje: brisanjem plana brišu se destinacije, aktivnosti, checklist stavke i share tokeni (SQL `ON DELETE CASCADE` kroz EF konfiguraciju)

## Nadogradnja: prikaz plana na mapi (ruta kretanja)

Implementirana je nadogradnja **br. 2** – tab „Ruta kretanja" u detaljima plana:

- interaktivna mapa (Leaflet + OpenStreetMap)
- markeri za svaku aktivnost sa koordinatama, numerisani po redosledu obilaska
- boja markera prema statusu aktivnosti (+ legenda)
- linija (ruta) između lokacija
- filter: ceo plan ili pojedinačan dan

## Tehnologije

| Sloj | Tehnologija |
|---|---|
| Frontend | React (Vite), Context API + useReducer, react-router, fetch kroz servisne klase |
| Backend | ASP.NET Core Web API (.NET 8), Entity Framework Core, JWT Bearer, BCrypt.Net |
| Baza | Microsoft SQL Server, EF Core migracije |
| Mikroservisi | 3 servisa sa odvojenim odgovornostima; Service Fabric klase (StatelessService / StatefulService) |
