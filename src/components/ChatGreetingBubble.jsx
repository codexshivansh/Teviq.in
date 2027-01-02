import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

const GREETING_DISMISSED_KEY = 'teviq_chat_greeting_dismissed';

function hasDismissedGreeting() {
  try {
    return window.sessionStorage.getItem(GREETING_DISMISSED_KEY) === 'true';
  } catch (error) {
    return false;
  }
}

function ChatGreetingBubble() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(hasDismissedGreeting);

  const dismissGreeting = () => {
    try {
      window.sessionStorage.setItem(GREETING_DISMISSED_KEY, 'true');
    } catch (error) {
      // Session storage can be unavailable in strict privacy modes.
    }
    setDismissed(true);
    setVisible(false);
  };

  useEffect(() => {
    if (dismissed) return undefined;
    const showTimer = setTimeout(() => setVisible(true), 1000);
    return () => clearTimeout(showTimer);
  }, [dismissed]);

  useEffect(() => {
    const handleWidgetLauncherClick = (event) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('.teviq-chat-button')) return;
      dismissGreeting();
    };

    document.addEventListener('click', handleWidgetLauncherClick, true);
    window.addEventListener('teviq:widget-opened', dismissGreeting);
    return () => {
      document.removeEventListener('click', handleWidgetLauncherClick, true);
      window.removeEventListener('teviq:widget-opened', dismissGreeting);
    };
  }, []);

  const openWidget = () => {
    dismissGreeting();
    document.querySelector('.teviq-chat-button')?.click();
  };

  if (!visible || dismissed) return null;
  return (
    <div className="site-greeting glass-panel">
      <button type="button" onClick={openWidget}>Hi! May I help you?</button>
      <button type="button" aria-label="Dismiss chat greeting" onClick={dismissGreeting}>
        <FiX aria-hidden="true" />
      </button>
    </div>
  );
}

export default ChatGreetingBubble;
