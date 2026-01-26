# CLAUDE.md - Lycéena Academy Orientation System

## Project Overview

A modern, Arabic-first web application to help Tunisian high school students make informed decisions about their baccalauréat section selection based on official Ministry of Education guidelines (Guide 2025).

- **Target Users:** Tunisian high school students aged 15-18
- **Primary Language:** Arabic (RTL)
- **Platform:** Mobile-first responsive web app
- **Brand:** Lycéena Academy

## Critical Terminology (MUST FOLLOW)

### Science Subjects
- **العلوم الفيزيائية (Sciences Physiques)** = ONE subject containing both Physics AND Chemistry
- **علوم الحياة والأرض (SVT)** = SEPARATE subject for Biology and Geology
- NEVER separate "الفيزياء" and "الكيمياء" as individual subjects

### University Admission
- Use **"الصيغة الإجمالية" (Score/FG)** NOT "المعدل" (Average) for university admission
- Formula: FG = Σ(Grade × Coefficient) ÷ Σ(Coefficients)

### Degree Names
- Use **"إجازة"** (3 years) - NEVER use "ليسانس"
- Use **"إجازة تطبيقية"** for Applied Bachelor
- Use **"ماجستير"** for Master's
- Use **"دكتوراه"** for PhD

### Engineering Schools
- Path: Bac → Classes Préparatoires (2 years) → Concours National → Engineering School (3 years)
- NO direct entry to المدارس الوطنية للمهندسين after Bac

## Academic Structure

### السنة الثانية (Year 2) - 5 Sections:
1. علوم (2 علوم)
2. علوم الإعلامية (2 علوم الإعلامية)
3. اقتصاد وخدمات (2 اقتصاد وخدمات)
4. آداب (2 آداب)
5. رياضة (2 رياضة)

### البكالوريا (Year 3) - 7 Sections:
1. علوم تجريبية
2. رياضيات
3. علوم تقنية
4. علوم الإعلامية
5. اقتصاد وتصرف
6. آداب
7. رياضة

## Design System

### Colors
```css
--navy-blue: #1a237e;
--lycena-green: #25C4A4;
--lycena-pink: #FF6B9D;
--gradient-primary: linear-gradient(135deg, #1a237e 0%, #25C4A4 100%);
```

### UI Requirements
- Glass morphism effects
- Multi-step wizard (NOT simple HTML forms)
- Animated transitions with Framer Motion
- Touch targets minimum 44x44px
- RTL support for Arabic

## Content Rules

### ALWAYS Include
- Warning: "المعلومات من دليل التوجيه الجامعي 2025. قد تتغير في 2026"
- Only institutions from official Guide 2025

### NEVER Include
- AI impact predictions on careers
- Automation risk scores
- Future job demand predictions
- Salary estimates (unless from official Tunisian sources)
- Invented universities or specializations

## Build Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## File Structure Guidelines

- Components in `/src/components`
- Pages in `/src/pages`
- Data/constants in `/src/data`
- Hooks in `/src/hooks`
- Utils in `/src/utils`
- Styles use Tailwind CSS

## Testing Checklist

Before any PR:
- [ ] RTL layout works correctly
- [ ] Mobile responsive (320px - 2560px)
- [ ] All Arabic text displays properly
- [ ] Touch targets ≥ 44px
- [ ] No horizontal scroll on mobile
- [ ] Science subjects correctly named
- [ ] Score (not Average) used for university paths
