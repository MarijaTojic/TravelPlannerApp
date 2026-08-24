# ✈️ TravelPlanner – Aplikacija za planiranje putovanja

> **Predmet:** Primena veb programiranja u infrastrukturnim sistemima  
> **Tema:** Razvoj web aplikacije za planiranje putovanja

---

## Arhitektura

```
┌─────────────────────────────────────────────────────┐
│              React Frontend (port 3000)              │
└────────┬───────────────┬──────────────┬─────────────┘
         ▼               ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  UserService │ │TravelService │ │ExpenseService│
│   port 5001  │ │  port 5002   │ │  port 5003   │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       └────────────────┴────────────────┘
                        ▼
              ┌──────────────────┐
              │  SQL Server 1433 │
              └──────────────────┘
```

## Preduslovi

- Node.js 18+
- .NET 8 SDK
- SQL Server ili Docker

## Pokretanje sistema

### Korak 1 – SQL Server (Docker)

```bash
docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourPassword123!" \
  -p 1433:1433 --name sql-server \
  -d mcr.microsoft.com/mssql/server:2022-latest
```

### Korak 2 – Migracija baze

```bash
sqlcmd -S localhost -U sa -P "YourPassword123!" -i migrations/001_init.sql
```

### Korak 3 – appsettings.json (u svakom servisu)

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=TravelPlannerDb;User Id=sa;Password=YourPassword123!;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Secret": "moj-super-tajni-kljuc-koji-ima-najmanje-32-karaktera!",
    "Issuer": "TravelPlanner",
    "Audience": "TravelPlannerUsers"
  }
}
```

### Korak 4 – Pokretanje servisa (3 terminala)

```bash
# Terminal 1
cd backend/UserService && dotnet restore && dotnet run --urls="http://localhost:5001"

# Terminal 2
cd backend/TravelService && dotnet restore && dotnet run --urls="http://localhost:5002"

# Terminal 3
cd backend/ExpenseService && dotnet restore && dotnet run --urls="http://localhost:5003"
```

### Korak 5 – Frontend

```bash
cd frontend
npm install
npm start
# http://localhost:3000
```

**.env fajl:**
```env
REACT_APP_USER_SERVICE_URL=http://localhost:5001
REACT_APP_TRAVEL_SERVICE_URL=http://localhost:5002
REACT_APP_EXPENSE_SERVICE_URL=http://localhost:5003
```

## Funkcionalnosti

- Registracija, logovanje, JWT autentikacija, BCrypt heširanje
- Uloge: korisnik i admin
- CRUD planovi putovanja (validacija datuma i budžeta)
- CRUD destinacije
- CRUD aktivnosti sa kalendarskim prikazom
- Evidencija troškova po kategorijama + pregled budžeta
- Packing lista sa toggle stavki
- Dijeljenje plana via QR kod (VIEW/EDIT pristup)
- Kaskadno brisanje svih povezanih entiteta
