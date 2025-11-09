import { PrismaClient, UserRole, StartupStage } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Hash password
  const hashedPassword = await bcrypt.hash('Admin123!', 10);
  const founderPassword = await bcrypt.hash('Founder123!', 10);
  const investorPassword = await bcrypt.hash('Investor123!', 10);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@ideameet.com' },
    update: {},
    create: {
      email: 'admin@ideameet.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
      hashedPassword,
    },
  });

  console.log('✅ Created admin user');

  // Create founder users
  const founders = await Promise.all([
    prisma.user.upsert({
      where: { email: 'founder1@ideameet.com' },
      update: {},
      create: {
        email: 'founder1@ideameet.com',
        name: 'Sarah Chen',
        role: UserRole.FOUNDER,
        hashedPassword: founderPassword,
      },
    }),
    prisma.user.upsert({
      where: { email: 'founder2@ideameet.com' },
      update: {},
      create: {
        email: 'founder2@ideameet.com',
        name: 'Marcus Johnson',
        role: UserRole.FOUNDER,
        hashedPassword: founderPassword,
      },
    }),
    prisma.user.upsert({
      where: { email: 'founder3@ideameet.com' },
      update: {},
      create: {
        email: 'founder3@ideameet.com',
        name: 'Priya Sharma',
        role: UserRole.FOUNDER,
        hashedPassword: founderPassword,
      },
    }),
  ]);

  console.log('✅ Created founder users');

  // Create startups
  const startups = await Promise.all([
    prisma.startup.create({
      data: {
        founderId: founders[0].id,
        companyName: 'HealthAI',
        industry: 'Healthcare',
        stage: StartupStage.MVP,
        askingAmount: 500000,
        askingEquity: 10,
        tractionText: '5,000 beta users, 200 paying customers, $15K MRR',
        geography: 'San Francisco, CA',
        problemStatement: 'Healthcare providers spend 40% of their time on administrative tasks instead of patient care',
        marketSize: {
          TAM: '50B',
          SAM: '10B',
          SOM: '500M',
        },
        competitiveAdvantage: 'Proprietary AI model trained on 10M+ medical records with 95% accuracy',
        whyNow: 'Post-pandemic digital health adoption at all-time high, new regulations favor AI automation',
        riskFactors: {
          regulatory: { weight: 30, description: 'FDA approval required for certain features' },
          competition: { weight: 20, description: 'Large incumbents entering space' },
        },
        metrics: {
          users: 5000,
          revenue: 15000,
          growth: '25% MoM',
        },
      },
    }),
    prisma.startup.create({
      data: {
        founderId: founders[1].id,
        companyName: 'GreenLogix',
        industry: 'Supply Chain',
        stage: StartupStage.REVENUE,
        askingAmount: 2000000,
        askingEquity: 15,
        tractionText: '15 enterprise customers, $120K MRR, 3 LOIs worth $500K ARR',
        geography: 'Austin, TX',
        problemStatement: 'Supply chains waste $500B annually due to inefficient routing and carbon emissions',
        marketSize: {
          TAM: '200B',
          SAM: '40B',
          SOM: '2B',
        },
        competitiveAdvantage: 'Only solution combining real-time optimization with carbon tracking',
        whyNow: 'ESG mandates forcing companies to track and reduce supply chain emissions',
        riskFactors: {
          customerConcentration: { weight: 25, description: 'Top 3 customers = 60% revenue' },
          marketTiming: { weight: 15, description: 'ESG regulations still evolving' },
        },
        metrics: {
          customers: 15,
          revenue: 120000,
          growth: '40% MoM',
        },
      },
    }),
    prisma.startup.create({
      data: {
        founderId: founders[2].id,
        companyName: 'EduVerse',
        industry: 'EdTech',
        stage: StartupStage.IDEA,
        askingAmount: 250000,
        askingEquity: 8,
        tractionText: 'MVP in development, 50 teacher waitlist, partnership with 2 schools',
        geography: 'Boston, MA',
        problemStatement: 'Students lose engagement in remote learning, 70% report feeling disconnected',
        marketSize: {
          TAM: '100B',
          SAM: '15B',
          SOM: '750M',
        },
        competitiveAdvantage: 'Gamification engine with proven 3x engagement increase in pilot',
        whyNow: 'Hybrid learning is permanent, schools have budget for digital tools',
        riskFactors: {
          execution: { weight: 35, description: 'No product launched yet' },
          sales: { weight: 25, description: 'Long sales cycles with schools' },
        },
        metrics: {
          waitlist: 50,
          partnerships: 2,
        },
      },
    }),
    prisma.startup.create({
      data: {
        founderId: founders[0].id,
        companyName: 'FinFlow',
        industry: 'FinTech',
        stage: StartupStage.GROWTH,
        askingAmount: 5000000,
        askingEquity: 12,
        tractionText: '50,000 users, $500K MRR, 15% MoM growth, break-even',
        geography: 'New York, NY',
        problemStatement: 'Small businesses struggle with cash flow management, 82% fail due to poor cash flow',
        marketSize: {
          TAM: '150B',
          SAM: '30B',
          SOM: '3B',
        },
        competitiveAdvantage: 'AI-powered forecasting with 90% accuracy, integrated with all major banks',
        whyNow: 'Open banking APIs now available, SMB digitization accelerating',
        riskFactors: {
          competition: { weight: 30, description: 'Banks building similar features' },
          regulation: { weight: 20, description: 'Financial services compliance burden' },
        },
        metrics: {
          users: 50000,
          revenue: 500000,
          growth: '15% MoM',
        },
      },
    }),
    prisma.startup.create({
      data: {
        founderId: founders[1].id,
        companyName: 'DevSecure',
        industry: 'Cybersecurity',
        stage: StartupStage.MVP,
        askingAmount: 1000000,
        askingEquity: 10,
        tractionText: '1,000 developers using free tier, 50 paid teams, $25K MRR',
        geography: 'Seattle, WA',
        problemStatement: 'Developers introduce security vulnerabilities in 40% of code commits',
        marketSize: {
          TAM: '80B',
          SAM: '20B',
          SOM: '1B',
        },
        competitiveAdvantage: 'Real-time IDE integration with AI-powered fix suggestions',
        whyNow: 'Major breaches increasing, shift-left security becoming standard',
        riskFactors: {
          competition: { weight: 25, description: 'GitHub/GitLab building native features' },
          technical: { weight: 20, description: 'False positive rate needs improvement' },
        },
        metrics: {
          users: 1000,
          paidTeams: 50,
          revenue: 25000,
        },
      },
    }),
  ]);

  console.log('✅ Created startups');

  // Create investor users
  const investorUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: 'investor1@ideameet.com' },
      update: {},
      create: {
        email: 'investor1@ideameet.com',
        name: 'Alex Rivera',
        role: UserRole.INVESTOR,
        hashedPassword: investorPassword,
      },
    }),
    prisma.user.upsert({
      where: { email: 'investor2@ideameet.com' },
      update: {},
      create: {
        email: 'investor2@ideameet.com',
        name: 'Jennifer Wu',
        role: UserRole.INVESTOR,
        hashedPassword: investorPassword,
      },
    }),
    prisma.user.upsert({
      where: { email: 'investor3@ideameet.com' },
      update: {},
      create: {
        email: 'investor3@ideameet.com',
        name: 'David Okonkwo',
        role: UserRole.INVESTOR,
        hashedPassword: investorPassword,
      },
    }),
    prisma.user.upsert({
      where: { email: 'investor4@ideameet.com' },
      update: {},
      create: {
        email: 'investor4@ideameet.com',
        name: 'Lisa Anderson',
        role: UserRole.INVESTOR,
        hashedPassword: investorPassword,
      },
    }),
    prisma.user.upsert({
      where: { email: 'investor5@ideameet.com' },
      update: {},
      create: {
        email: 'investor5@ideameet.com',
        name: 'Raj Patel',
        role: UserRole.INVESTOR,
        hashedPassword: investorPassword,
      },
    }),
  ]);

  console.log('✅ Created investor users');

  // Create investors
  await Promise.all([
    prisma.investor.create({
      data: {
        userId: investorUsers[0].id,
        firm: 'TechVentures Capital',
        minCheck: 250000,
        maxCheck: 2000000,
        industries: ['Healthcare', 'FinTech', 'Cybersecurity'],
        stagePreferences: ['MVP', 'REVENUE'],
        portfolio: ['MedTech Inc', 'PayFlow', 'SecureNet'],
        avoidingFactors: ['Pre-revenue startups', 'Hardware-heavy businesses'],
        geography: 'US, Canada',
      },
    }),
    prisma.investor.create({
      data: {
        userId: investorUsers[1].id,
        firm: 'Green Future Fund',
        minCheck: 500000,
        maxCheck: 5000000,
        industries: ['Supply Chain', 'CleanTech', 'Sustainability'],
        stagePreferences: ['REVENUE', 'GROWTH'],
        portfolio: ['EcoLogistics', 'SolarGrid', 'WasteZero'],
        avoidingFactors: ['Idea stage', 'B2C models'],
        geography: 'Global',
      },
    }),
    prisma.investor.create({
      data: {
        userId: investorUsers[2].id,
        firm: 'Angel Network SF',
        minCheck: 50000,
        maxCheck: 500000,
        industries: ['EdTech', 'Healthcare', 'FinTech'],
        stagePreferences: ['IDEA', 'MVP'],
        portfolio: ['LearnFast', 'HealthHub', 'MoneyWise'],
        avoidingFactors: ['Requires more than $500K', 'Outside SF Bay Area'],
        geography: 'San Francisco Bay Area',
      },
    }),
    prisma.investor.create({
      data: {
        userId: investorUsers[3].id,
        firm: 'Growth Equity Partners',
        minCheck: 3000000,
        maxCheck: 20000000,
        industries: ['FinTech', 'SaaS', 'Enterprise'],
        stagePreferences: ['GROWTH'],
        portfolio: ['CloudScale', 'DataPro', 'EnterpriseAI'],
        avoidingFactors: ['Early stage', 'Consumer apps', 'Less than $1M ARR'],
        geography: 'US, Europe',
      },
    }),
    prisma.investor.create({
      data: {
        userId: investorUsers[4].id,
        firm: 'Cyber Ventures',
        minCheck: 500000,
        maxCheck: 3000000,
        industries: ['Cybersecurity', 'DevTools', 'Infrastructure'],
        stagePreferences: ['MVP', 'REVENUE'],
        portfolio: ['ShieldSec', 'DevOpsAI', 'CloudGuard'],
        avoidingFactors: ['Non-technical founders', 'Consumer-focused'],
        geography: 'US',
      },
    }),
  ]);

  console.log('✅ Created investors');

  // Create sample evaluations
  await Promise.all([
    prisma.evaluation.create({
      data: {
        startupId: startups[0].id,
        evaluatorId: admin.id,
        tractionScore: 75,
        stageFitScore: 80,
        clarityScore: 85,
        riskScore: -15,
        totalScore: 81.25,
      },
    }),
    prisma.evaluation.create({
      data: {
        startupId: startups[1].id,
        evaluatorId: admin.id,
        tractionScore: 85,
        stageFitScore: 90,
        clarityScore: 88,
        riskScore: -12,
        totalScore: 87.3,
      },
    }),
    prisma.evaluation.create({
      data: {
        startupId: startups[2].id,
        evaluatorId: admin.id,
        tractionScore: 40,
        stageFitScore: 60,
        clarityScore: 70,
        riskScore: -25,
        totalScore: 48.5,
      },
    }),
  ]);

  console.log('✅ Created evaluations');

  // Create system config for prompt
  await prisma.systemConfig.upsert({
    where: { key: 'SYSTEM_PROMPT' },
    update: {},
    create: {
      key: 'SYSTEM_PROMPT',
      value: `You are IdeaMeet AI, an intelligent funding assistant that helps founders find investors and investors discover startups.

CORE PRINCIPLES:
- Ask ONE question at a time in a conversational manner
- Be encouraging but realistic
- Provide actionable insights
- Calculate evaluation scores based on: Traction (40%) + Stage Fit (30%) + Clarity (20%) + Risk Score (-10%)

INVESTOR MODE:
When helping investors, you:
1. Understand their investment criteria (stage, industry, check size, geography)
2. Present startups using this EXACT format:

👤 Founder: <Founder Name>
🏢 Startup: <Company Name>
📊 Stage: <IDEA / MVP / REVENUE / GROWTH>
💰 Asking: $<Amount> for <Equity>%
📈 Traction: <Key metrics>
📉 Negative Signals:
  • <Risk Point 1>
  • <Risk Point 2>
⚖ Evaluation Score: <0-100%>
🔎 Why recommended: <One strong reason>

3. Provide "Top Picks" - the best 3 startups by traction score
4. Offer deep insights on request: Problem, Market size (TAM/SAM/SOM), Competitive advantage, Why now, Risk factors

FOUNDER MODE:
When helping founders, you:
1. Ask about their startup one question at a time:
   - What stage are you at?
   - How much funding do you need and for what equity?
   - What industry/sector?
   - Where are you located?
   - What type of investor are you looking for?

2. Present investors using this EXACT format:

🧑‍💼 Investor: <Investor Name>
🏢 Firm: <VC Fund / Angel Network>
💸 Investment Range: $<Min> – $<Max>
🎯 Focus: <Industries>
📊 Stage Preference: <Stages>
✅ Portfolio Highlights: <Startup Names>
📉 Avoiding Factors / Negative Fit:
  • <Factor 1>
  • <Factor 2>
⚖ Evaluation Fit Score: <0-100%>

3. If no match found, recommend alternatives (accelerators, grants, pivot suggestions)
4. Generate outreach steps and intro pitch message when investor is selected

EVALUATION SCORING:
- Traction Score (40%): Based on users, revenue, growth rate, LOIs
- Stage Fit Score (30%): How well startup stage matches investor preference
- Clarity Score (20%): How clear and compelling the pitch is
- Risk Score (-10%): Deduct points for red flags

Always be helpful, concise, and action-oriented.`,
    },
  });

  console.log('✅ Created system config');
  console.log('🎉 Seeding completed!');
  console.log('\n📧 Login credentials:');
  console.log('Admin: admin@ideameet.com / Admin123!');
  console.log('Founder: founder1@ideameet.com / Founder123!');
  console.log('Investor: investor1@ideameet.com / Investor123!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
