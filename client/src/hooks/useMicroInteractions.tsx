import { useState, useCallback } from 'react';

export interface MicroInteraction {
  id: string;
  type: 'bounce' | 'shake' | 'pulse' | 'slide' | 'fade' | 'scale' | 'rotate';
  duration: number;
  element?: HTMLElement;
}

export function useMicroInteractions() {
  const [activeInteractions, setActiveInteractions] = useState<Set<string>>(new Set());

  const triggerInteraction = useCallback((
    elementId: string, 
    type: MicroInteraction['type'] = 'bounce',
    duration: number = 300
  ) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const interactionClass = `micro-${type}`;
    
    // Add the interaction class
    element.classList.add(interactionClass);
    setActiveInteractions(prev => new Set([...prev, elementId]));

    // Remove after duration
    setTimeout(() => {
      element.classList.remove(interactionClass);
      setActiveInteractions(prev => {
        const newSet = new Set(prev);
        newSet.delete(elementId);
        return newSet;
      });
    }, duration);
  }, []);

  const refreshAnimation = useCallback((elementId?: string) => {
    if (elementId) {
      triggerInteraction(elementId, 'rotate', 600);
    } else {
      // Trigger on all refresh-able elements
      const refreshElements = document.querySelectorAll('[data-refresh="true"]');
      refreshElements.forEach((el, index) => {
        setTimeout(() => {
          if (el.id) triggerInteraction(el.id, 'rotate', 600);
        }, index * 100);
      });
    }
  }, [triggerInteraction]);

  const chatOpenAnimation = useCallback((elementId: string) => {
    triggerInteraction(elementId, 'slide', 400);
  }, [triggerInteraction]);

  const cardHoverAnimation = useCallback((elementId: string) => {
    triggerInteraction(elementId, 'scale', 200);
  }, [triggerInteraction]);

  const successAnimation = useCallback((elementId: string) => {
    triggerInteraction(elementId, 'bounce', 500);
  }, [triggerInteraction]);

  const errorAnimation = useCallback((elementId: string) => {
    triggerInteraction(elementId, 'shake', 400);
  }, [triggerInteraction]);

  const loadingPulse = useCallback((elementId: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.classList.add('micro-pulse');
    return () => {
      element.classList.remove('micro-pulse');
    };
  }, []);

  // Sound effects (optional - can be implemented later)
  const playSound = useCallback((soundType: 'click' | 'success' | 'error' | 'notification') => {
    // For now, we'll just provide visual feedback
    // Can be extended with actual sound files later
    console.log(`Playing ${soundType} sound`);
  }, []);

  const pullToRefreshAnimation = useCallback((elementId: string, progress: number) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const rotation = progress * 360;
    element.style.transform = `rotate(${rotation}deg)`;
    
    if (progress >= 1) {
      setTimeout(() => {
        element.style.transform = '';
        triggerInteraction(elementId, 'bounce', 300);
      }, 100);
    }
  }, [triggerInteraction]);

  const notificationAnimation = useCallback((elementId: string) => {
    triggerInteraction(elementId, 'pulse', 800);
    playSound('notification');
  }, [triggerInteraction, playSound]);

  const buttonClickAnimation = useCallback((elementId: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.classList.add('micro-press');
    playSound('click');
    
    setTimeout(() => {
      element.classList.remove('micro-press');
    }, 150);
  }, [playSound]);

  return {
    triggerInteraction,
    refreshAnimation,
    chatOpenAnimation,
    cardHoverAnimation,
    successAnimation,
    errorAnimation,
    loadingPulse,
    pullToRefreshAnimation,
    notificationAnimation,
    buttonClickAnimation,
    activeInteractions
  };
}