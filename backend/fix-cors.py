content = open('src/index.ts', encoding='utf-8').read()
content = content.replace(
    'app.use(cors({ origin: "http://localhost:3000" }));',
    'app.use(cors());'
)
open('src/index.ts', 'w', encoding='utf-8').write(content)
print('CORS fixed')