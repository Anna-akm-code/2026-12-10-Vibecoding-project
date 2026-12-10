# Leadameleon
Run locally with Node.js 20+: `npm install`, copy `.env.example` to `.env`, add keys, `npm start`, open http://localhost:3000.

30-minute MVP: HTML form → POST /api/search → parallel Reddit, X and Google collectors → OpenAI filters and summarizes → result cards. One live source first. UI: public/index.html. Collectors: collectors/reddit.js, twitter.js, google.js. Lead owns server.js and qualify.js. Each collector exports async search(query) returning [{source,url,text}]. Use authorized providers, keep keys in .env, report partial failures. No database or orchestration service required for this demo.


**Live demo in Lovable:** [Open Prosp3ct](https://YOUR-APP.lovable.app)
