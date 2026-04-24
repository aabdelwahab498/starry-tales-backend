# Starry Tales / NajmaH Backend API

A production-ready backend API for a multilingual AI-powered children's storytelling SaaS platform.

## Tech Stack

- **Node.js** + **TypeScript**
- **Express.js**
- **PostgreSQL** + **Prisma ORM**
- **Zod** validation
- **JWT** authentication
- **bcrypt** password hashing
- **Paymob** payment integration

## Project Structure

```
starry-tales-backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── config/
│   │   ├── env.ts             # Environment variables
│   │   └── database.ts        # Prisma client singleton
│   ├── controllers/           # Request handlers
│   ├── services/              # Business logic
│   ├── routes/                # API route definitions
│   ├── middleware/
│   │   ├── auth.ts            # JWT + role authentication
│   │   ├── validate.ts        # Zod validation
│   │   ├── error-handler.ts   # Global error handler
│   │   └── upload.ts          # File upload (multer)
│   ├── validations/           # Zod schemas
│   ├── utils/
│   │   ├── jwt.ts             # JWT helpers
│   │   ├── password.ts        # bcrypt helpers
│   │   ├── slugify.ts         # URL slug generation
│   │   ├── ai-generator.ts    # AI story generation
│   │   └── paymob.ts          # Paymob HMAC verification
│   └── types/
│       └── index.ts           # Shared TypeScript types
├── server.ts                  # Express app bootstrap
├── package.json
├── tsconfig.json
└── .env.example
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Database Setup

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Run Development Server

```bash
npm run dev
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | JWT |

### Stories
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/stories` | Get published stories | Public |
| GET | `/api/stories/:id` | Get story by ID | Public |
| POST | `/api/stories` | Create story | Admin/Editor |
| PUT | `/api/stories/:id` | Update story | Admin/Editor |
| DELETE | `/api/stories/:id` | Delete story | Admin |

### AI Stories
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/ai/stories` | Generate AI story | JWT |

### Payments (Paymob)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/payments/intent` | Create payment intent | JWT |
| POST | `/api/payments/webhook` | Paymob webhook | Public |

### Subscriptions
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/subscriptions` | Get user subscriptions | JWT |
| POST | `/api/subscriptions` | Create subscription | JWT |
| PUT | `/api/subscriptions/:id` | Update subscription | Admin |

### Store
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/store/products` | Get all products | Public |
| GET | `/api/store/products/:id` | Get product by ID | Public |
| POST | `/api/store/products` | Create product | Admin |
| PUT | `/api/store/products/:id` | Update product | Admin |
| DELETE | `/api/store/products/:id` | Delete product | Admin |
| GET | `/api/store/orders` | Get orders | Admin |
| GET | `/api/store/orders/:id` | Get order by ID | JWT |
| POST | `/api/store/orders` | Create order | Public |
| PUT | `/api/store/orders/:id/status` | Update order status | Admin |

### Blog
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/blog` | Get blog posts | Public |
| GET | `/api/blog/slug/:slug` | Get post by slug | Public |
| GET | `/api/blog/:id` | Get post by ID | Public |
| POST | `/api/blog` | Create post | Admin/Editor |
| PUT | `/api/blog/:id` | Update post | Admin/Editor |
| DELETE | `/api/blog/:id` | Delete post | Admin |

### Drawing Competition
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/drawings` | Get all entries | Public |
| GET | `/api/drawings/leaderboard` | Get leaderboard | Public |
| GET | `/api/drawings/:id` | Get entry by ID | Public |
| POST | `/api/drawings` | Upload entry | JWT |
| POST | `/api/drawings/vote` | Vote for entry | JWT |

### Contact
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/contact` | Send message | Public |
| GET | `/api/contact` | Get messages | Admin |
| PUT | `/api/contact/:id/read` | Mark as read | Admin |
| DELETE | `/api/contact/:id` | Delete message | Admin |

## Database Schema

### Models
- **User** - Authentication & roles
- **Subscription** - Plan management
- **Story** - Multilingual stories
- **AIStory** - AI-generated stories
- **Product** - Store products
- **Order** + **OrderItem** - Store orders
- **BlogPost** - Blog content
- **DrawingEntry** + **Vote** - Competition
- **ContactMessage** - Contact form
- **Payment** - Payment records

### Multilingual Support
JSON fields store content in 6 languages:
```json
{
  "en": "English",
  "ar": "Arabic",
  "fr": "French",
  "es": "Spanish",
  "de": "German",
  "it": "Italian"
}
```

## Security Features

- ✅ Zod input validation on all endpoints
- ✅ JWT authentication with role-based access
- ✅ bcrypt password hashing (12 rounds)
- ✅ Paymob webhook HMAC verification
- ✅ Rate limiting (100 req/15min, 10 AI req/hour)
- ✅ Helmet security headers
- ✅ CORS protection

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiration |
| `PAYMOB_API_KEY` | Paymob API key |
| `PAYMOB_INTEGRATION_ID` | Paymob integration ID |
| `PAYMOB_IFRAME_ID` | Paymob iframe ID |
| `PAYMOB_HMAC_SECRET` | Paymob webhook secret |
| `AI_API_KEY` | OpenAI/AI provider API key |

## Scripts

```bash
npm run dev          # Development server
npm run build        # Build for production
npm start            # Start production server
npm run prisma:generate   # Generate Prisma client
npm run prisma:migrate    # Run database migrations
npm run prisma:studio     # Open Prisma Studio
```

## License

MIT

