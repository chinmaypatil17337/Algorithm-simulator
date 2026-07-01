# Algorithm Simulator

An interactive web-based platform for visualizing and learning fundamental Computer Science algorithms through step-by-step simulations. The project provides an intuitive interface that helps students understand the working of various algorithms instead of simply memorizing them.

---

## Features

### Operating System Algorithms
- CPU Scheduling
- Page Replacement
- Disk Scheduling
- Memory Management
- Process Synchronization
- Deadlock Handling

### Data Structures & Algorithms
- Sorting Algorithms
- Binary Search
- Greedy Algorithms
- Graph Algorithms
- Dynamic Programming
- Backtracking

### SPCC (System Programming & Compiler Construction)
- Assembler
- Macro Processor
- Parsing Techniques
- Code Generation

### Cryptography
- Classical Cryptography
- Symmetric Encryption
- Asymmetric Encryption
- Hash Functions
- Network Security

### Artificial Intelligence
- Search Algorithms
- Minimax Algorithm
- Machine Learning Basics
- Neural Networks

### Additional Modules
- Virtual Lab
- Algorithm Library
- Experiment History
- Leaderboard
- Analytics Dashboard
- User Authentication

---

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui

### Backend & Database
- Supabase
- PostgreSQL

### State Management
- TanStack React Query

### Routing
- React Router DOM

---

## Project Structure

```
Algorithm-Simulator/
│
├── public/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── integrations/
│   ├── lib/
│   └── utils/
│
├── package.json
├── vite.config.ts
└── README.md
```

---

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Algorithm-Simulator
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Running the Project

Start the development server.

```bash
npm run dev
```

The application will be available at

```
http://localhost:5173
```

---

## Build for Production

```bash
npm run build
```

Preview the production build

```bash
npm run preview
```

---

## Available Scripts

| Command | Description |
|----------|-------------|
| `npm run dev` | Starts development server |
| `npm run build` | Creates production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Execute test suite |

---

## Educational Purpose

This simulator is designed to help students:

- Understand algorithm execution visually.
- Learn through interactive simulations.
- Compare different algorithms.
- Practice operating system concepts.
- Explore compiler design.
- Study cryptography fundamentals.
- Improve algorithmic problem-solving.

---

## Screenshots

Add screenshots of the following pages:

- Dashboard
- CPU Scheduling
- Page Replacement
- Disk Scheduling
- Sorting Visualizer
- Graph Algorithms
- Cryptography Module
- AI Module

---

## Future Enhancements

- More algorithm visualizations
- Performance comparison graphs
- Quiz module
- Export simulation reports
- Dark/Light theme customization
- Mobile responsive improvements
- Additional AI algorithms

---

## Requirements

- Node.js 18+
- npm 9+
- Modern Web Browser

---

## License

This project is developed for educational purposes.

---

## Author

**Chinmay Patil**

Bachelor of Engineering (Computer Engineering)

---

## Acknowledgements

- React
- Vite
- Tailwind CSS
- Supabase
- shadcn/ui
- TanStack Query