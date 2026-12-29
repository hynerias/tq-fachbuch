# Container-Ebene des Shops

```mermaid
flowchart LR
  kunde(["Kundin oder Kunde"]) -->|HTTPS| web["Web<br/>NGINX, React"]
  backstube(["Backstube"]) -->|HTTPS, SSE| web
  web -->|JSON| shop["Shop<br/>Node.js, Express"]
  shop -->|SQL| db[("PostgreSQL<br/>Bestellungen")]
  shop -->|Werte| redis[("Redis<br/>darf vergessen")]
  shop -.->|HTTPS| zahlung["Zahlungsdienst<br/>fremdes System"]
```
