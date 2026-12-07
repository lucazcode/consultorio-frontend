# Acolher — frontend (Expo + React Native)

Aplicativo mobile/web de gestão de pacientes de um consultório, em JavaScript puro,
consumindo a **Consultório API** (Spring Boot) em tempo real.

Este projeto é a versão integrada do frontend: as telas e os componentes originais foram
mantidos, mas os dados mockados foram substituídos por chamadas HTTP autenticadas com JWT.

## Requisitos

- Node.js 20 ou superior
- npm
- Backend em execução (`http://localhost:8080`)
- Expo Go no celular, emulador Android/iOS ou navegador

## Como rodar

1. Suba o backend em `dev` (veja o README do `consultorio-api`).
2. Nesta pasta:

```bash
npm install
npx expo start
```

3. Abra no destino desejado:

```bash
npm run web       # navegador
npm run android   # emulador/dispositivo Android
npm run ios       # simulador iOS (macOS)
```

Ou escaneie o QR Code com o Expo Go.

### Credenciais do seed (backend em `dev`)

| Campo  | Valor                           |
| ------ | ------------------------------- |
| E-mail | `profissional@consultorio.test` |
| Senha  | `Consultorio@123`               |

## Conexão com a API

A URL base é resolvida automaticamente em `src/config/api.js`:

1. `EXPO_PUBLIC_API_URL`, se definida;
2. host do Metro (útil para aparelho físico na mesma rede);
3. `http://10.0.2.2:8080/api/v1` no emulador Android;
4. `http://localhost:8080/api/v1` na web e no simulador iOS.

Para forçar um endereço, crie um `.env` na raiz:

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:8080/api/v1
```

> Em aparelho físico, o computador e o celular precisam estar na mesma rede e a porta
> `8080` deve estar acessível. O backend em `dev` libera CORS para `localhost:8081` e
> `localhost:19006`; requisições nativas não sofrem CORS.

## O que foi integrado

- **Login real** em `POST /auth/login`, com token Bearer em memória e logout.
- **Pacientes** com paginação (`conteudo`), busca local por nome, criação, edição e exclusão.
- **Ficha completa** carregada por `GET /pacientes/{id}`.
- **Anotações** criadas por `POST /pacientes/{id}/anotacoes` (data/hora do servidor).
- **Menu Questionários** (Acesso rápido): criação, listagem, pré-visualização e exclusão de
  questionários em `/questionarios`, montados como um formulário (perguntas de **texto**,
  **múltipla escolha** ou **caixas de seleção**, cada uma opcional ou obrigatória).
- **Questionários aplicados** no paciente: só é possível **aplicar** um questionário já criado
  (`POST /pacientes/{id}/questionarios`), ver as respostas e **excluir** (com confirmação).
- **Concorrência otimista**: o campo `versao` é enviado no `PUT`; conflitos retornam `409`.
- **Enums** `Sexo` e `Escolaridade` no formato técnico da API, com rótulos em português.
- **CPF e telefone** enviados somente com dígitos e exibidos com máscara.
- **Erros RFC 7807** convertidos em mensagens legíveis (inclusive a lista `erros`).

### Contrato resumido

| Método   | Caminho                                      | Uso no app            |
| -------- | -------------------------------------------- | --------------------- |
| POST     | `/auth/login`                                | autenticação          |
| GET      | `/pacientes?page=0&size=100&sort=nome,asc`   | lista de pacientes    |
| GET      | `/pacientes/{id}`                            | ficha completa        |
| POST     | `/pacientes`                                 | cadastro              |
| PUT      | `/pacientes/{id}`                            | edição (com `versao`) |
| DELETE   | `/pacientes/{id}`                            | exclusão              |
| GET/POST | `/pacientes/{id}/anotacoes`                  | prontuário            |
| GET/POST | `/pacientes/{id}/questionarios`              | aplicados / aplicar   |
| DELETE   | `/pacientes/{id}/questionarios/{aplicadoId}` | excluir aplicado      |
| GET/POST | `/questionarios`                             | listar / criar modelo |
| GET      | `/questionarios/{id}`                        | modelo completo       |
| DELETE   | `/questionarios/{id}`                        | excluir modelo        |

Base: `http://localhost:8080/api/v1`. Swagger: `http://localhost:8080/swagger-ui.html`.

## Estrutura

```
App.js
src/
├── components/   # componentes visuais reutilizáveis
├── config/       # resolução da URL da API
├── constants/    # enums, opções e textos
├── context/      # AuthContext, PatientsContext e QuestionnairesContext
├── hooks/        # usePatientForm
├── navigation/   # React Navigation v7 (stack)
├── screens/      # Login, Dashboard, Patients, PatientDetail, Questionnaires, Agenda
├── services/     # apiClient, authService, patientsService e questionariosService
├── theme/        # cores, espaçamento e tipografia
└── utils/        # CPF, máscaras, datas, idade e formatação
```

## Scripts

```bash
npm run start         # Expo
npm run web           # Expo web
npm run android       # Android
npm run ios           # iOS
npm run lint          # ESLint
npm run format        # Prettier (grava)
npm run format:check  # Prettier (verifica)
```

## Abrindo no VS Code

1. `Arquivo > Abrir Pasta…` e selecione `consultorio-frontend`.
2. Abra o terminal integrado e rode `npm install`.
3. Rode `npx expo start` (ou `npm run web`).
4. Extensões recomendadas: **Expo Tools** e **React Native Tools** (opcionais).

## Observações e limitações

- O token fica somente em memória: recarregar o app ou sair exige novo login.
- A agenda continua como tela "Em breve"; não há endpoint de agenda nesta versão.
- A busca é feita no cliente sobre a página carregada (até 100 registros).
- Em caso de `409`, a ficha foi alterada em outra sessão; reabra o paciente para recarregar.
- Excluir um questionário criado não afeta os já aplicados a pacientes: eles guardam uma cópia
  das perguntas e das respostas.
- Excluir um questionário aplicado é definitivo e pede confirmação antes de chamar a API.
- Na web, a data de nascimento é digitada no formato `DD/MM/AAAA` (o seletor nativo é usado em Android/iOS).

## Checklist de entrega

- [x] Login JWT e logout
- [x] Lista, criação, edição e exclusão de pacientes
- [x] Ficha completa com enums e máscaras corretas
- [x] Anotações via endpoint próprio
- [x] Menu Questionários: criar (estilo formulário), listar, visualizar e excluir
- [x] Aplicar questionário existente ao paciente, ver respostas e excluir com confirmação
- [x] Tratamento de erros RFC 7807
- [x] Concorrência otimista com `versao`
- [x] ESLint e Prettier configurados
