import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, Eye, User, Database, Globe, Mail, Phone } from 'lucide-react';

const PrivacyPolicyPage = () => {
  const [lastUpdated, setLastUpdated] = useState('2024-01-01');

  useEffect(() => {
    // Fetch privacy policy data from API
    const fetchPrivacyPolicy = async () => {
      try {
        const response = await fetch('/api/privacy-policy');
        if (response.ok) {
          const data = await response.json();
          setLastUpdated(data.lastUpdated);
        }
      } catch (error) {
        console.error('Error fetching privacy policy:', error);
      }
    };

    fetchPrivacyPolicy();
  }, []);

  const sections = [
    {
      id: 'introduction',
      title: 'Introduction',
      icon: <ShieldCheck className="w-6 h-6" />,
      content: `Welcome to Trading AI Pro. We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about this privacy policy, or our practices with regards to your personal information, please contact us at privacy@tradingaipro.com.`
    },
    {
      id: 'information-we-collect',
      title: 'Information We Collect',
      icon: <Database className="w-6 h-6" />,
      content: `We collect personal information that you voluntarily provide to us when you register on the platform, express an interest in obtaining information about us or our products and services, when you participate in activities on the platform, or otherwise contact us.

The personal information we collect may include:
- Name and contact information (email address, phone number)
- Account credentials (username, password)
- Payment information (credit card details, billing address)
- Trading preferences and settings
- Communication preferences
- Device and usage information`,
      subsections: [
        {
          title: 'Automatically Collected Information',
          content: `When you visit our platform, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies that are installed on your device.`
        },
        {
          title: 'Information from Third Parties',
          content: `We may receive information about you from other sources, such as social media platforms, marketing partners, and publicly available sources.`
        }
      ]
    },
    {
      id: 'how-we-use-information',
      title: 'How We Use Your Information',
      icon: <Eye className="w-6 h-6" />,
      content: `We use personal information collected via our platform for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.

We use the information we collect or receive:
- To facilitate account creation and login process
- To send you marketing and promotional communications
- To send administrative information to you
- To fulfill and manage your orders
- To post testimonials
- To deliver targeted advertising to you
- To protect our platform and prevent fraud
- To enforce our terms, conditions, and policies
- To respond to legal requests and prevent harm`,
      subsections: [
        {
          title: 'Legal Basis for Processing',
          content: `We process your personal information when we have a valid legal reason to do so, including when you have given us consent, when processing is necessary for the performance of a contract, or when processing is necessary for our legitimate interests.`
        }
      ]
    },
    {
      id: 'information-sharing',
      title: 'Information Sharing and Disclosure',
      icon: <Globe className="w-6 h-6" />,
      content: `We may process or share your data that we hold based on the following legal basis:
- Consent: We may process your data if you have given us specific consent to use your personal information for a specific purpose.
- Legitimate Interests: We may process your data when it is reasonably necessary to achieve our legitimate business interests.
- Performance of a Contract: Where we have entered into a contract with you, we may process your personal information to fulfill the terms of our contract.
- Legal Obligations: We may disclose your information where we are legally required to do so in order to comply with applicable law, governmental requests, a judicial proceeding, court order, or legal process.
- Vital Interests: We may disclose your information where we believe it is necessary to investigate, prevent, or take action regarding potential violations of our policies, suspected fraud, situations involving potential threats to the safety of any person, and illegal activities.`
    },
    {
      id: 'data-security',
      title: 'Data Security',
      icon: <Lock className="w-6 h-6" />,
      content: `We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure, so we cannot promise or guarantee that hackers, cybercriminals, or other unauthorized third parties will not be able to defeat our security and improperly collect, access, steal, or modify your information.

We have put in place procedures to deal with any suspected personal data breach and will notify you and any applicable regulator of a breach where we are legally required to do so.`,
      subsections: [
        {
          title: 'Security Measures',
          content: `- Encryption of data in transit and at rest
- Regular security assessments and penetration testing
- Access controls and authentication mechanisms
- Regular security training for employees
- Incident response plan`
        }
      ]
    },
    {
      id: 'your-rights',
      title: 'Your Privacy Rights',
      icon: <User className="w-6 h-6" />,
      content: `In some regions (like the European Economic Area, United Kingdom, and California), you have certain rights under applicable data protection laws. These may include the right to:
- Request access and obtain a copy of your personal information
- Request rectification or erasure
- Restrict the processing of your personal information
- Data portability
- Opt-out of marketing communications

If you would like to exercise any of these rights, please contact us using the contact details provided below. We will consider and act upon any request in accordance with applicable data protection laws.`,
      subsections: [
        {
          title: 'Withdrawing Consent',
          content: `If we are relying on your consent to process your personal information, you have the right to withdraw your consent at any time. Please note however that this will not affect the lawfulness of the processing before its withdrawal.`
        }
      ]
    },
    {
      id: 'cookies',
      title: 'Cookies and Tracking Technologies',
      content: `We may use cookies and similar tracking technologies to access or store information. Specific information about how we use such technologies and how you can refuse certain cookies is set out in our Cookie Policy.

You can set your browser to refuse all or some browser cookies, or to alert you when websites set or access cookies. If you disable or refuse cookies, please note that some parts of this website may become inaccessible or not function properly.`
    },
    {
      id: 'data-retention',
      title: 'Data Retention',
      content: `We will only keep your personal information for as long as it is necessary for the purposes set out in this privacy policy, unless a longer retention period is required or permitted by law.

When we have no ongoing legitimate business need to process your personal information, we will either delete or anonymize such information, or, if this is not possible, then we will securely store your personal information and isolate it from any further processing until deletion is possible.`
    },
    {
      id: 'children-privacy',
      title: "Children's Privacy",
      content: `Our platform is not intended for children under 18 years of age. No one under age 18 may provide any personal information to or on the platform. We do not knowingly collect personal information from children under 18. If you are under 18, do not use or provide any information on this platform.

If we learn we have collected or received personal information from a child under 18 without verification of parental consent, we will delete that information. If you believe we might have any information from or about a child under 18, please contact us.`
    },
    {
      id: 'updates',
      title: 'Updates to This Policy',
      content: `We may update this privacy policy from time to time. The updated version will be indicated by an updated "Last updated" date and the updated version will be effective as soon as it is accessible. If we make material changes to this privacy policy, we may notify you either by prominently posting a notice of such changes or by directly sending you a notification.

We encourage you to review this privacy policy frequently to be informed of how we are protecting your information.`
    },
    {
      id: 'contact',
      title: 'Contact Us',
      icon: <Mail className="w-6 h-6" />,
      content: `If you have questions or comments about this policy, you may contact our Data Protection Officer (DPO) by email at privacy@tradingaipro.com, by phone at +1 (555) 123-4567, or by post to:

Trading AI Pro
Data Protection Officer
123 Security Street
San Francisco, CA 94107
United States`,
      subsections: [
        {
          title: 'Complaints',
          content: `If you have a complaint about our use of your information, you can contact the Information Commissioner's Office (ICO) or your local data protection authority.`
        }
      ]
    }
  ];

  return (
    <>
      <Helmet>
        <title>Privacy Policy - Trading AI Pro</title>
        <meta name="description" content="Read our comprehensive privacy policy to understand how we collect, use, and protect your personal information at Trading AI Pro." />
        <meta name="keywords" content="privacy policy, data protection, GDPR, CCPA, personal information, trading platform" />
      </Helmet>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-6">
            <ShieldCheck className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h1 className="text-4xl font-bold text-dark-900 dark:text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-dark-600 dark:text-dark-400 mb-2">
            Last updated: {lastUpdated}
          </p>
          <p className="text-dark-500 dark:text-dark-500">
            Your privacy is important to us. This policy explains how we collect, use, and protect your information.
          </p>
        </motion.div>

        {/* Quick Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white dark:bg-dark-800 rounded-2xl shadow-soft p-6 mb-8 sticky top-4 z-10"
        >
          <h2 className="text-lg font-semibold text-dark-900 dark:text-white mb-4">
            Quick Navigation
          </h2>
          <div className="flex flex-wrap gap-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="inline-flex items-center px-4 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 transition-colors text-sm font-medium"
              >
                {section.icon && <span className="mr-2">{section.icon}</span>}
                {section.title}
              </a>
            ))}
          </div>
        </motion.div>

        {/* Policy Content */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <motion.section
              key={section.id}
              id={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white dark:bg-dark-800 rounded-2xl shadow-soft overflow-hidden"
            >
              {/* Section Header */}
              <div className="border-b border-dark-100 dark:border-dark-700 px-8 py-6">
                <div className="flex items-center gap-4">
                  {section.icon && (
                    <div className="flex-shrink-0">
                      {section.icon}
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-dark-900 dark:text-white">
                      {section.title}
                    </h2>
                    {section.id === 'introduction' && (
                      <p className="text-sm text-dark-500 dark:text-dark-500 mt-1">
                        Section {index + 1} of {sections.length}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Section Content */}
              <div className="px-8 py-6">
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <p className="text-dark-700 dark:text-dark-300 leading-relaxed whitespace-pre-line">
                    {section.content}
                  </p>

                  {/* Subsections */}
                  {section.subsections && (
                    <div className="mt-6 space-y-6">
                      {section.subsections.map((subsection, subIndex) => (
                        <div key={subIndex} className="pl-4 border-l-2 border-primary-500">
                          <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-2">
                            {subsection.title}
                          </h3>
                          <p className="text-dark-600 dark:text-dark-400">
                            {subsection.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl p-8 text-white"
        >
          <div className="flex items-center gap-4 mb-6">
            <ShieldCheck className="w-8 h-8" />
            <h2 className="text-2xl font-bold">Privacy Summary</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>We collect only necessary information</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>Your data is encrypted and secure</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>We never sell your personal information</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>You control your privacy settings</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>Transparent data practices</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span>GDPR and CCPA compliant</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 bg-white dark:bg-dark-800 rounded-2xl shadow-soft p-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-2">
                Questions About Privacy?
              </h3>
              <p className="text-dark-600 dark:text-dark-400">
                Contact our Data Protection Officer for any privacy-related inquiries.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="mailto:privacy@tradingaipro.com"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors"
              >
                <Mail className="w-4 h-4" />
                Email DPO
              </a>
              <a
                href="tel:+15551234567"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-dark-100 dark:bg-dark-700 hover:bg-dark-200 dark:hover:bg-dark-600 text-dark-700 dark:text-dark-300 rounded-lg font-medium transition-colors"
              >
                <Phone className="w-4 h-4"