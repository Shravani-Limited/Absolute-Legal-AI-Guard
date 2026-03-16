import {
    ChevronRight,
    ArrowRight,
    Mail,
    Globe,
    Shield,
    Server
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LandingNav } from './LandingPage'

const StaticPageView = ({ type, onBack }: { type: 'about' | 'privacy' | 'terms' | 'contact'; onBack: () => void }) => {
    const content = {
        about: {
            title: 'About Aegis Legal',
            subtitle: 'The future of UK Legal Intelligence',
            sections: [
                {
                    heading: 'Our Mission',
                    content: 'Aegis Legal was founded in 2026 with a singular mission: to democratize access to UK legal compliance through precision intelligence. Our platform leverages advanced large language models fine-tuned on the "Ground Truth" of UK legislation, specifically the Data Protection Act 2018.'
                },
                {
                    heading: 'Our Approach',
                    content: 'We believe that compliance shouldn\'t be a blocker to innovation. By automating the most tedious aspects of legal research, document auditing, and policy drafting, we empower legal teams to focus on strategy and risk management.'
                },
                {
                    heading: 'Technology',
                    content: 'Our multi-agent swarm architecture combines Constitutional AI, GraphRAG knowledge retrieval, and inference-time scaling to deliver Bletchley-standard accuracy. Every response is grounded in verified statutory citations from our 7,500+ fragment knowledge base.'
                },
                {
                    heading: 'Company Information',
                    content: 'Headquartered in Mildenhall, Aegis Legal is a trading name of Shravani Limited (Company No: 15862442), dedicated to building the most reliable compliance infrastructure in the world.'
                }
            ],
            stats: [
                { label: 'Founded', value: '2026' },
                { label: 'Legislative Fragments', value: '7,500+' },
                { label: 'Accuracy Rate', value: '99%' },
                { label: 'UK Based', value: '100%' }
            ]
        },
        privacy: {
            title: 'Privacy Policy',
            subtitle: 'Your data sovereignty is our priority',
            sections: [
                {
                    heading: '1. Introduction',
                    content: 'This Privacy Policy explains how Shravani Limited (trading as "Aegis Legal", Company No: 15862442) collects, uses, and protects your personal information. We are committed to protecting your privacy and complying with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. Our registered office is at 82a James Carter Road, Mildenhall, IP28 7DE, United Kingdom.'
                },
                {
                    heading: '2. Data Controller',
                    content: 'Shravani Limited is the data controller responsible for your personal data. You can contact our Data Protection Officer at privacy@aegislegal.ai or by writing to our registered office address.'
                },
                {
                    heading: '3. Information We Collect',
                    content: 'We collect the following types of information: (a) Account Information: name, email address, company name, job title, and billing information; (b) Usage Data: search queries, documents uploaded for analysis, generated policies, and platform interaction data; (c) Technical Data: IP address, browser type, device information, and cookies; (d) Communication Data: correspondence with our support team and feedback.'
                },
                {
                    heading: '4. Legal Basis for Processing',
                    content: 'We process your personal data under the following legal bases: (a) Contract Performance: to provide our AI legal services as agreed; (b) Legitimate Interests: to improve our services, prevent fraud, and ensure security; (c) Legal Obligation: to comply with UK laws and regulations; (d) Consent: where you have given explicit consent for specific processing activities.'
                },
                {
                    heading: '5. How We Use Your Information',
                    content: 'We use your information to: provide and maintain our AI legal research services; process your legislative searches and document analysis; generate compliance policies and reports; send service updates and security alerts; improve our AI models and platform features (using only aggregated, anonymized data); respond to your inquiries and provide customer support; comply with legal obligations and enforce our terms.'
                },
                {
                    heading: '6. Data Residency & Storage',
                    content: 'All UK customer data is processed and stored exclusively within the United Kingdom using UK-based data centers. We maintain strict data sovereignty to ensure compliance with UK GDPR requirements. Data is retained for the duration of your subscription plus 90 days, after which it is securely deleted unless we are required by law to retain it longer.'
                },
                {
                    heading: '7. Data Security',
                    content: 'We implement industry-leading security measures including: AES-256 encryption for data at rest; TLS 1.3 encryption for data in transit; regular security audits and penetration testing; access controls and authentication mechanisms; secure backup and disaster recovery procedures; employee training on data protection. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.'
                },
                {
                    heading: '8. No AI Training on Your Data',
                    content: 'We NEVER use your uploaded corporate documents, search queries, or generated policies to train our AI models. Your proprietary information remains confidential and is used solely to provide services to you. Our AI models are trained exclusively on publicly available UK legislation and regulatory guidance.'
                },
                {
                    heading: '9. Data Sharing & Third Parties',
                    content: 'We do not sell your personal data. We may share your data with: (a) Service Providers: cloud hosting, payment processing, and analytics services under strict data processing agreements; (b) Legal Authorities: when required by law or to protect our legal rights; (c) Business Transfers: in the event of a merger, acquisition, or sale of assets, with notice to you.'
                },
                {
                    heading: '10. Your Rights Under UK GDPR',
                    content: 'You have the following rights: (a) Right of Access: obtain confirmation of data processing and a copy of your data; (b) Right to Rectification: correct inaccurate or incomplete data; (c) Right to Erasure: request deletion of your data ("right to be forgotten"); (d) Right to Restrict Processing: limit how we use your data; (e) Right to Data Portability: receive your data in a structured, machine-readable format; (f) Right to Object: object to processing based on legitimate interests; (g) Right to Withdraw Consent: withdraw consent at any time; (h) Right to Lodge a Complaint: file a complaint with the Information Commissioner\'s Office (ICO).'
                },
                {
                    heading: '11. Cookies & Tracking',
                    content: 'We use essential cookies to operate our platform and optional analytics cookies to improve user experience. You can control cookie preferences through your browser settings. We do not use third-party advertising cookies or tracking pixels.'
                },
                {
                    heading: '12. International Data Transfers',
                    content: 'We do not transfer UK customer data outside the United Kingdom. If international transfers become necessary, we will ensure appropriate safeguards are in place under UK GDPR Article 46.'
                },
                {
                    heading: '13. Children\'s Privacy',
                    content: 'Our services are not intended for individuals under 18 years of age. We do not knowingly collect personal data from children. If we become aware of such collection, we will delete the data immediately.'
                },
                {
                    heading: '14. Changes to This Policy',
                    content: 'We may update this Privacy Policy from time to time. We will notify you of material changes via email or platform notification at least 30 days before they take effect. Continued use of our services after changes constitutes acceptance.'
                },
                {
                    heading: '15. Contact & Complaints',
                    content: 'For privacy inquiries, to exercise your rights, or to file a complaint, contact us at: Email: privacy@aegislegal.ai; Post: Data Protection Officer, Shravani Limited, 82a James Carter Road, Mildenhall, IP28 7DE, UK. You also have the right to lodge a complaint with the Information Commissioner\'s Office (ICO): Website: ico.org.uk; Helpline: 0303 123 1113.'
                },
                {
                    heading: '16. Effective Date',
                    content: 'This Privacy Policy is effective as of February 14, 2026. Last updated: February 14, 2026.'
                }
            ]
        },
        terms: {
            title: 'Terms of Service',
            subtitle: 'Legal agreement for using our platform',
            sections: [
                {
                    heading: '1. Agreement to Terms',
                    content: 'By accessing or using Aegis Legal (the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the Service. These Terms constitute a legally binding agreement between you and Shravani Limited (Company No: 15862442), trading as Aegis Legal ("we", "us", "our").'
                },
                {
                    heading: '2. Service Description',
                    content: 'Aegis Legal provides an AI-powered legal research and compliance platform that: (a) searches UK legislation including the Data Protection Act 2018 and UK GDPR; (b) analyzes documents for compliance gaps; (c) generates privacy policies and compliance documentation; (d) provides real-time regulatory alerts from the ICO. The Service is a tool to assist legal professionals and does NOT constitute legal advice. You should always consult with a qualified solicitor or barrister for legal advice specific to your circumstances.'
                },
                {
                    heading: '3. Eligibility & Account Registration',
                    content: 'You must be at least 18 years old and have the legal capacity to enter into contracts. You must provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials. You must notify us immediately of any unauthorized access to your account. You may not share your account with others or create multiple accounts.'
                },
                {
                    heading: '4. Subscription Plans & Billing',
                    content: 'We offer multiple subscription tiers (Starter, Pro, Enterprise) with different features and usage limits. Subscription fees are billed monthly or annually in advance. All fees are non-refundable except as required by law. We reserve the right to change pricing with 30 days notice. Failure to pay may result in service suspension or termination. Enterprise customers may have custom billing terms in their separate agreement.'
                },
                {
                    heading: '5. Acceptable Use Policy',
                    content: 'You agree NOT to: (a) use the Service for any unlawful purpose or in violation of any laws; (b) attempt to gain unauthorized access to our systems or other users\' accounts; (c) interfere with or disrupt the Service or servers; (d) use automated systems (bots, scrapers) without written permission; (e) reverse engineer, decompile, or disassemble our AI models or software; (f) remove or modify any proprietary notices; (g) use the Service to generate content that violates third-party rights; (h) resell or redistribute the Service without authorization.'
                },
                {
                    heading: '6. Intellectual Property Rights',
                    content: 'You retain all rights to: (a) documents you upload to the Service; (b) policies and reports you generate using the Service. We retain all rights to: (a) our AI models, algorithms, and knowledge graphs; (b) the Aegis Legal platform, interface, and branding; (c) our proprietary legislative database and annotations. You grant us a limited license to process your uploaded documents solely to provide the Service. This license terminates when you delete the documents or close your account.'
                },
                {
                    heading: '7. AI Accuracy & Limitations',
                    content: 'While we strive for 99% accuracy, our AI system: (a) may occasionally produce incorrect or incomplete information; (b) should not be relied upon as the sole basis for legal decisions; (c) may not reflect the most recent legislative changes (we update regularly but cannot guarantee real-time accuracy); (d) cannot account for all factual circumstances of your specific situation. You are responsible for verifying all AI-generated content with qualified legal professionals before relying on it.'
                },
                {
                    heading: '8. Disclaimer of Warranties',
                    content: 'THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DISCLAIM ALL WARRANTIES INCLUDING: (a) MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT; (b) ACCURACY, RELIABILITY, OR COMPLETENESS OF CONTENT; (c) UNINTERRUPTED OR ERROR-FREE OPERATION; (d) SECURITY OF DATA TRANSMISSION. Some jurisdictions do not allow disclaimer of implied warranties, so some of the above may not apply to you.'
                },
                {
                    heading: '9. Limitation of Liability',
                    content: 'TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR: (a) INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES; (b) LOSS OF PROFITS, DATA, USE, OR GOODWILL; (c) DAMAGES RESULTING FROM RELIANCE ON AI-GENERATED CONTENT; (d) DAMAGES EXCEEDING THE AMOUNT YOU PAID US IN THE 12 MONTHS BEFORE THE CLAIM. This limitation applies regardless of the legal theory (contract, tort, negligence, etc.) and even if we were advised of the possibility of such damages.'
                },
                {
                    heading: '10. Indemnification',
                    content: 'You agree to indemnify, defend, and hold harmless Shravani Limited, its officers, directors, employees, and agents from any claims, damages, losses, liabilities, and expenses (including legal fees) arising from: (a) your use of the Service; (b) your violation of these Terms; (c) your violation of any third-party rights; (d) your uploaded content or generated policies.'
                },
                {
                    heading: '11. Data Protection & Privacy',
                    content: 'Our collection and use of personal data is governed by our Privacy Policy, which is incorporated into these Terms by reference. By using the Service, you consent to our data practices as described in the Privacy Policy. We comply with the UK GDPR and Data Protection Act 2018.'
                },
                {
                    heading: '12. Termination',
                    content: 'You may terminate your account at any time through your account settings or by contacting support. We may suspend or terminate your account if you: (a) violate these Terms; (b) fail to pay subscription fees; (c) engage in fraudulent or illegal activity; (d) pose a security risk to the Service. Upon termination: (a) your access to the Service will cease immediately; (b) we will delete your data within 90 days unless required by law to retain it; (c) you remain liable for any outstanding fees.'
                },
                {
                    heading: '13. Modifications to Service & Terms',
                    content: 'We reserve the right to modify or discontinue the Service at any time with reasonable notice. We may update these Terms from time to time. Material changes will be notified via email or platform notification at least 30 days in advance. Continued use after changes constitutes acceptance. If you do not agree to changes, you must stop using the Service and may terminate your account.'
                },
                {
                    heading: '14. Governing Law & Dispute Resolution',
                    content: 'These Terms are governed by the laws of England and Wales, without regard to conflict of law principles. Any disputes shall be resolved through: (a) Good faith negotiations for 30 days; (b) Mediation if negotiations fail; (c) Litigation in the courts of England and Wales if mediation fails. You agree to submit to the exclusive jurisdiction of the courts of England and Wales.'
                },
                {
                    heading: '15. Severability & Waiver',
                    content: 'If any provision of these Terms is found to be unenforceable, the remaining provisions will remain in full effect. Our failure to enforce any right or provision does not constitute a waiver of that right or provision.'
                },
                {
                    heading: '16. Entire Agreement',
                    content: 'These Terms, together with our Privacy Policy and any Enterprise Agreement, constitute the entire agreement between you and Shravani Limited regarding the Service and supersede all prior agreements.'
                },
                {
                    heading: '17. Contact Information',
                    content: 'For questions about these Terms, contact us at: Email: legal@aegislegal.ai; Post: Legal Department, Shravani Limited, 82a James Carter Road, Mildenhall, IP28 7DE, United Kingdom; Company No: 15862442 (Companies House).'
                },
                {
                    heading: '18. Effective Date',
                    content: 'These Terms of Service are effective as of February 14, 2026. Last updated: February 14, 2026.'
                }
            ]
        },
        contact: {
            title: 'Contact Us',
            subtitle: 'Reach out to our legal excellence team',
            sections: [
                {
                    heading: 'General Inquiries',
                    content: 'For general questions about our platform, pricing, or features, reach out to our team.'
                },
                {
                    heading: 'Enterprise Support',
                    content: 'Need custom deployment, SSO integration, or dedicated support? Our enterprise team is here to help.'
                },
                {
                    heading: 'Security Matters',
                    content: 'For urgent security matters or to report vulnerabilities, please contact our security team immediately.'
                }
            ],
            contactInfo: [
                { icon: Mail, label: 'Email', value: 'info@shravani.group' },
                { icon: Globe, label: 'Office', value: '82a, James Carter Road, Mildenhall, IP28 7DE, UK' },
                { icon: Shield, label: 'Security', value: 'security@aegislegal.ai' },
                { icon: Server, label: 'Company No', value: '15862442 (Companies House)' }
            ]
        }
    }

    const page = content[type]

    return (
        <div className="min-h-screen relative overflow-hidden bg-slate-950">
            {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
            </div>

            {/* Navigation */}
            <LandingNav onNavigate={() => { }} />

            {/* Content */}
            <div className="relative z-10 pt-32 pb-20">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="space-y-4 mb-12 animate-fade-in-up">
                        <Button
                            variant="ghost"
                            onClick={() => onBack()}
                            className="text-slate-500 hover:text-white hover:bg-slate-900 mb-4 font-bold"
                        >
                            <ChevronRight className="w-4 h-4 mr-2 rotate-180" />
                            Back to Application
                        </Button>
                        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black tracking-widest px-3">
                            {type.toUpperCase()} PROTOCOL
                        </Badge>
                        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white tracking-tighter leading-tight">
                            {page.title}
                        </h1>
                        <p className="text-xl text-slate-500 max-w-3xl font-medium">
                            {page.subtitle}
                        </p>
                    </div>

                    {/* Stats for About Page */}
                    {'stats' in page && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 animate-fade-in-up delay-100">
                            {page.stats.map((stat, index) => (
                                <Card key={index} className="glass border-slate-800/50 p-8 text-center bg-slate-900/40">
                                    <p className="text-4xl font-black text-emerald-400 mb-2 tracking-tighter">{stat.value}</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">{stat.label}</p>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Sections */}
                    <div className="space-y-6 animate-fade-in-up delay-200">
                        {page.sections.map((section, index) => (
                            <Card key={index} className="border-slate-800 glass border-slate-800/50 p-10 bg-slate-900/20 group hover:bg-slate-900/40 transition-all">
                                <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-4">
                                    <div className="w-1.5 h-8 bg-gradient-to-b from-emerald-500 to-blue-500 rounded-full group-hover:h-10 transition-all" />
                                    {section.heading}
                                </h2>
                                <p className="text-slate-400 leading-relaxed text-lg font-medium">
                                    {section.content}
                                </p>
                            </Card>
                        ))}
                    </div>

                    {/* Contact Info for Contact Page */}
                    {'contactInfo' in page && (
                        <div className="mt-12 animate-fade-in-up delay-300">
                            <Card className="border-slate-800 glass border-slate-800/50 p-10 bg-slate-900/40">
                                <h2 className="text-2xl font-black text-white mb-8 tracking-tight">Establish Secure Connection</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {page.contactInfo.map((info, index) => {
                                        const Icon = info.icon
                                        return (
                                            <div key={index} className="flex items-start gap-6 p-6 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-emerald-500/30 transition-all group">
                                                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/20 transition-all">
                                                    <Icon className="w-7 h-7 text-emerald-500" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.2em] mb-2">{info.label}</p>
                                                    <p className="text-white font-bold leading-tight">{info.value}</p>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* CTA Section */}
                    <div className="mt-20 text-center animate-fade-in-up delay-400">
                        <Card className="border-slate-800 glass border-slate-800/50 p-16 bg-gradient-to-br from-emerald-500/5 to-blue-500/5 relative overflow-hidden">
                            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/10 blur-[100px] rounded-full" />
                            <h3 className="text-4xl font-black text-white mb-6 tracking-tight">
                                Sovereign Legal Intelligence.
                            </h3>
                            <p className="text-lg text-slate-500 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                                Join the vanguard of UK legal teams using Aegis Swarm for statutory precision and GDPR compliance.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
                                <Button
                                    onClick={() => onBack()}
                                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black px-10 h-14 rounded-2xl shadow-xl shadow-emerald-500/20"
                                >
                                    GET STARTED NOW
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => onBack()}
                                    className="border-slate-800 text-white hover:bg-slate-900 h-14 px-10 rounded-2xl font-bold"
                                >
                                    BACK TO HOME
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StaticPageView
