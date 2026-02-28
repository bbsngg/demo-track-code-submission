import React, { useState, useEffect, useRef } from 'react';
import { Check, LogIn, Loader2 } from 'lucide-react';
import ClaudeLogo from './ClaudeLogo';
import CursorLogo from './CursorLogo';
import CodexLogo from './CodexLogo';
import LoginModal from './LoginModal';
import { authenticatedFetch } from '../utils/api';
import { IS_PLATFORM } from '../constants/config';

const Onboarding = ({ onComplete }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [activeLoginProvider, setActiveLoginProvider] = useState(null);
  const [selectedProject] = useState({ name: 'default', fullPath: IS_PLATFORM ? '/workspace' : '' });

  const [claudeAuthStatus, setClaudeAuthStatus] = useState({
    authenticated: false,
    email: null,
    loading: true,
    error: null
  });

  const [cursorAuthStatus, setCursorAuthStatus] = useState({
    authenticated: false,
    email: null,
    loading: true,
    error: null
  });

  const [codexAuthStatus, setCodexAuthStatus] = useState({
    authenticated: false,
    email: null,
    loading: true,
    error: null
  });

  const prevActiveLoginProviderRef = useRef(undefined);

  useEffect(() => {
    const prevProvider = prevActiveLoginProviderRef.current;
    prevActiveLoginProviderRef.current = activeLoginProvider;

    const isInitialMount = prevProvider === undefined;
    const isModalClosing = prevProvider !== null && activeLoginProvider === null;

    if (isInitialMount || isModalClosing) {
      checkClaudeAuthStatus();
      checkCursorAuthStatus();
      checkCodexAuthStatus();
    }
  }, [activeLoginProvider]);

  const checkClaudeAuthStatus = async () => {
    try {
      const response = await authenticatedFetch('/api/cli/claude/status');
      if (response.ok) {
        const data = await response.json();
        setClaudeAuthStatus({
          authenticated: data.authenticated,
          email: data.email,
          loading: false,
          error: data.error || null
        });
      } else {
        setClaudeAuthStatus({
          authenticated: false,
          email: null,
          loading: false,
          error: 'Failed to check authentication status'
        });
      }
    } catch (statusError) {
      console.error('Error checking Claude auth status:', statusError);
      setClaudeAuthStatus({
        authenticated: false,
        email: null,
        loading: false,
        error: statusError.message
      });
    }
  };

  const checkCursorAuthStatus = async () => {
    try {
      const response = await authenticatedFetch('/api/cli/cursor/status');
      if (response.ok) {
        const data = await response.json();
        setCursorAuthStatus({
          authenticated: data.authenticated,
          email: data.email,
          loading: false,
          error: data.error || null
        });
      } else {
        setCursorAuthStatus({
          authenticated: false,
          email: null,
          loading: false,
          error: 'Failed to check authentication status'
        });
      }
    } catch (statusError) {
      console.error('Error checking Cursor auth status:', statusError);
      setCursorAuthStatus({
        authenticated: false,
        email: null,
        loading: false,
        error: statusError.message
      });
    }
  };

  const checkCodexAuthStatus = async () => {
    try {
      const response = await authenticatedFetch('/api/cli/codex/status');
      if (response.ok) {
        const data = await response.json();
        setCodexAuthStatus({
          authenticated: data.authenticated,
          email: data.email,
          loading: false,
          error: data.error || null
        });
      } else {
        setCodexAuthStatus({
          authenticated: false,
          email: null,
          loading: false,
          error: 'Failed to check authentication status'
        });
      }
    } catch (statusError) {
      console.error('Error checking Codex auth status:', statusError);
      setCodexAuthStatus({
        authenticated: false,
        email: null,
        loading: false,
        error: statusError.message
      });
    }
  };

  const handleClaudeLogin = () => setActiveLoginProvider('claude');
  const handleCursorLogin = () => setActiveLoginProvider('cursor');
  const handleCodexLogin = () => setActiveLoginProvider('codex');

  const handleLoginComplete = (exitCode) => {
    if (exitCode === 0) {
      if (activeLoginProvider === 'claude') {
        checkClaudeAuthStatus();
      } else if (activeLoginProvider === 'cursor') {
        checkCursorAuthStatus();
      } else if (activeLoginProvider === 'codex') {
        checkCodexAuthStatus();
      }
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      const response = await authenticatedFetch('/api/user/complete-onboarding', {
        method: 'POST'
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to complete onboarding');
      }

      if (onComplete) {
        onComplete();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="bg-card rounded-lg shadow-lg border border-border p-8">
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LogIn className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Connect Your AI Agents</h2>
                <p className="text-muted-foreground">
                  Login to your AI coding assistant. This is optional.
                </p>
              </div>

              <div className="space-y-3">
                <div className={`border rounded-lg p-4 transition-colors ${
                  claudeAuthStatus.authenticated
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                    : 'border-border bg-card'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                        <ClaudeLogo size={20} />
                      </div>
                      <div>
                        <div className="font-medium text-foreground flex items-center gap-2">
                          Claude Code
                          {claudeAuthStatus.authenticated && <Check className="w-4 h-4 text-green-500" />}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {claudeAuthStatus.loading ? 'Checking...' :
                           claudeAuthStatus.authenticated ? claudeAuthStatus.email || 'Connected' : 'Not connected'}
                        </div>
                      </div>
                    </div>
                    {!claudeAuthStatus.authenticated && !claudeAuthStatus.loading && (
                      <button
                        onClick={handleClaudeLogin}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Login
                      </button>
                    )}
                  </div>
                </div>

                <div className={`border rounded-lg p-4 transition-colors ${
                  cursorAuthStatus.authenticated
                    ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                    : 'border-border bg-card'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                        <CursorLogo size={20} />
                      </div>
                      <div>
                        <div className="font-medium text-foreground flex items-center gap-2">
                          Cursor
                          {cursorAuthStatus.authenticated && <Check className="w-4 h-4 text-green-500" />}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {cursorAuthStatus.loading ? 'Checking...' :
                           cursorAuthStatus.authenticated ? cursorAuthStatus.email || 'Connected' : 'Not connected'}
                        </div>
                      </div>
                    </div>
                    {!cursorAuthStatus.authenticated && !cursorAuthStatus.loading && (
                      <button
                        onClick={handleCursorLogin}
                        className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Login
                      </button>
                    )}
                  </div>
                </div>

                <div className={`border rounded-lg p-4 transition-colors ${
                  codexAuthStatus.authenticated
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                    : 'border-border bg-card'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                        <CodexLogo size={20} />
                      </div>
                      <div>
                        <div className="font-medium text-foreground flex items-center gap-2">
                          Codex
                          {codexAuthStatus.authenticated && <Check className="w-4 h-4 text-green-500" />}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {codexAuthStatus.loading ? 'Checking...' :
                           codexAuthStatus.authenticated ? codexAuthStatus.email || 'Connected' : 'Not connected'}
                        </div>
                      </div>
                    </div>
                    {!codexAuthStatus.authenticated && !codexAuthStatus.loading && (
                      <button
                        onClick={handleCodexLogin}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Login
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-center text-sm text-muted-foreground pt-2">
                <p>You can configure these later in Settings.</p>
              </div>
            </div>

            {error && (
              <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

            <div className="flex items-center justify-end mt-8 pt-6 border-t border-border">
              <button
                onClick={handleFinish}
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors duration-200"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Completing...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Complete Setup
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeLoginProvider && (
        <LoginModal
          provider={activeLoginProvider}
          projectName={selectedProject.name}
          projectPath={selectedProject.fullPath}
          onClose={() => setActiveLoginProvider(null)}
          onComplete={handleLoginComplete}
        />
      )}
    </>
  );
};

export default Onboarding;
