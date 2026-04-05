                />
                Call Us
              </a>
            </div>
          </div>
        </motion.div>

        {/* Download Option */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-8 text-center"
        >
          <button
            onClick={() => {
              const element = document.createElement('a');
              const text = sections.map(s => `${s.title}\n${s.content}`).join('\n\n');
              const blob = new Blob([text], { type: 'text/plain' });
              element.href = URL.createObjectURL(blob);
              element.download = `trading-ai-privacy-policy-${lastUpdated}.txt`;
              document.body.appendChild(element);
              element.click();
              document.body.removeChild(element);
            }}
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-dark-200 dark:border-dark-700 hover:border-primary-500 dark:hover:border-primary-500 text-dark-700 dark:text-dark-300 hover:text-primary-600 dark:hover:text-primary-400 rounded-lg font-medium transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Privacy Policy
          </button>
        </motion.div>

        {/* Back to Top */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-12 text-center"
        >
          <a
            href="#introduction"
            className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            Back to Top
          </a>
        </motion.div>
      </div>
    </>
  );
};

export default PrivacyPolicyPage;