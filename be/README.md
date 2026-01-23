## Course Selling Website Backend in Bun + Hono

To install dependencies:
```sh
bun install
```
Step to Start

1. Add Database url in .env
2. migrate the db and generate client
```sh
    bunx prisma migrate dev --name init
```
```sh
    bunx prisma generate
```
3. run 
```sh
    bun dev
```

open http://localhost:3000
