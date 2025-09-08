import React, { useState, useEffect, useRef } from 'react';
import { formatTime } from '../../lib/format';
import { usePlayer } from '../../app/providers/PlayerProvider';

interface TimeBarProps {
  current: number;
  duration: number;
  onSeek: (sec: number) => void;
}

const NUM_SEGMENTS = 30;

export const TimeBar = ({ current, duration, onSeek }: TimeBarProps) => {
  const progress = duration > 0 ? current / duration : 0;
  const litSegments = Math.floor(progress * NUM_SEGMENTS);
  const { currentTrack } = usePlayer();
  
  // 状态管理
  const [displayTrack, setDisplayTrack] = useState(currentTrack);
  const [animationState, setAnimationState] = useState<'stable' | 'entering' | 'exiting' | 'empty'>('stable');
  const previousTrackIdRef = useRef<string | null>(currentTrack?.id || null);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // 监听 currentTrack 变化，触发过渡效果
  useEffect(() => {
    const currentTrackId = currentTrack?.id || null;
    const previousTrackId = previousTrackIdRef.current;

    // 如果轨道发生变化
    if (currentTrackId !== previousTrackId) {
      // 清除之前的定时器
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }

      if (currentTrackId && previousTrackId) {
        // 从一个轨道切换到另一个轨道
        setAnimationState('exiting');

        animationTimeoutRef.current = setTimeout(() => {
          setDisplayTrack(currentTrack);
          setAnimationState('entering');

          animationTimeoutRef.current = setTimeout(() => {
            setAnimationState('stable');
          }, 600); // entering 动画持续时间
        }, 400); // exiting 动画持续时间

      } else if (currentTrackId && !previousTrackId) {
        // 从空状态到有轨道
        setDisplayTrack(currentTrack);
        setAnimationState('entering');

        animationTimeoutRef.current = setTimeout(() => {
          setAnimationState('stable');
        }, 600);

      } else if (!currentTrackId && previousTrackId) {
        // 从有轨道到空状态
        setAnimationState('exiting');

        animationTimeoutRef.current = setTimeout(() => {
          setAnimationState('empty');
          setDisplayTrack(null);
        }, 400);
      }
    }

    previousTrackIdRef.current = currentTrackId;

    // 清理函数
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [currentTrack?.id]);
  
  // 根据动画状态获取样式
  const getAnimationStyles = () => {
    switch (animationState) {
      case 'exiting':
        return 'opacity-0 scale-95 blur-sm';
      case 'entering':
        return 'opacity-100 scale-100 blur-0';
      case 'stable':
        return 'opacity-100 scale-100 blur-0';
      case 'empty':
        return 'opacity-30 scale-95 blur-sm';
      default:
        return 'opacity-100 scale-100 blur-0';
    }
  };
  
  const getBrightnessStyle = () => {
    switch (animationState) {
      case 'exiting':
        return 'brightness-90';
      case 'entering':
        return 'brightness-110';
      case 'empty':
        return 'brightness-90';
      default:
        return 'brightness-100';
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = clickX / rect.width;
      onSeek(duration * percentage);
    }
  };

  return (
    <div className="flex flex-col gap-1 digital-font text-[var(--wm-text-dark)]">
      {/* Label + Time with Track Info */}
      <div className="flex flex-col">
        <span className="text-xs font-bold tracking-wider">Timer</span>
        <div
          className={`flex justify-between items-center text-lg p-2 rounded digital-font transition-all duration-500 ease-in-out ${getBrightnessStyle()}`}
          style={{
            backgroundColor: '#a6ada5',
            color: '#11120c',
            fontWeight: 'normal',
            WebkitTextStroke: '0.6px #11120c',
            boxShadow:
              'inset 1px 1px 3px rgba(0,0,0,0.45), inset -1px -1px 3px rgba(255,255,255,0.35)',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '2px',
          }}
        >
          {/* Left side: Track info */}
          <div className={`flex flex-col text-left transition-all duration-500 ease-in-out ${getAnimationStyles()}`}>
            {/* Song title on top */}
            <span className="text-base font-semibold leading-tight relative overflow-hidden pr-2" 
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: 'vertical',
                    maxHeight: '2.4em', // 大约两行的高度
                    lineHeight: '1.2em'
                  }}>
              {displayTrack?.title || 'No Track'}
              {/* Loading indicator */}
              {(animationState === 'exiting' || animationState === 'entering') && (
                <span className="absolute -right-4 top-0 text-xs animate-pulse z-10">
                  {animationState === 'exiting' ? '⋯' : '♪'}
                </span>
              )}
            </span>
            {/* Artist name below */}
            <span className="text-sm opacity-80 leading-tight">
              {displayTrack?.artist || 'Unknown Artist'}
            </span>
          </div>
          
          {/* Right side: Time info */}
          <div className="flex flex-col text-right">
            <span className="text-base leading-tight">{formatTime(current)}</span>
            <span className="text-sm opacity-80 leading-tight">{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Label + Progress */}
      <div className="flex flex-col">
        <span className="text-xs font-bold tracking-wider">Progress</span>
        <div
          className={`w-full h-4 rounded p-1 flex items-center gap-px cursor-pointer transition-all duration-500 ease-in-out ${getBrightnessStyle()}`}
          style={{
            backgroundColor: '#a6ada5',
            boxShadow:
              'inset 1px 1px 3px rgba(0,0,0,0.45), inset -1px -1px 3px rgba(255,255,255,0.35)',
          }}
          onClick={handleSeek}
        >
          {Array.from({ length: NUM_SEGMENTS }).map((_, i) => (
            <div
              key={i}
              className="h-full flex-1 rounded-sm"
              style={{
                backgroundColor: i < litSegments ? '#11120c' : 'transparent',
                transition: 'background-color 0.2s',
                boxShadow:
                  i < litSegments
                    ? 'inset 1px 1px 3px rgba(0,0,0,0.45), inset -1px -1px 3px rgba(255,255,255,0.35)'
                    : 'none',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};