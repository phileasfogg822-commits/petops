# Windows PowerShell script to run the backend development server
$env:NODE_ENV = 'development'
npx tsx server/index.ts
