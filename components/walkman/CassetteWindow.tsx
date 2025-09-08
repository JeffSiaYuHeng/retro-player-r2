import React, { useState, useEffect, useRef } from 'react';
import type { PlayerStatus } from '../../types';
import { usePlayer } from '../../app/providers/PlayerProvider';

interface CassetteWindowProps {
    status: PlayerStatus;
    reduceMotion: boolean;
    currentTime: number;
    duration: number;
}

const Spool = ({ tapeRadius, animationClass, animationStyle }: { tapeRadius: number; animationClass: string; animationStyle: React.CSSProperties }) => {
    return (
        <div className="w-24 h-24 rounded-full flex items-center justify-center relative">
            {/* Tape winding */}
            <div
                className="bg-gray-800 rounded-full transition-all duration-500 ease-linear"
                style={{ width: `${tapeRadius * 2}px`, height: `${tapeRadius * 2}px` }}
            />
            {/* Spool hub + spokes */}
            <div className={`absolute inset-0 ${animationClass}`} style={animationStyle}>
                <div className="w-full h-full rounded-full relative">
                    <div className="absolute top-1/2 left-1/2 w-8 h-8 -translate-x-1/2 -translate-y-1/2 bg-gray-500/30 rounded-full border-2 border-gray-600 flex items-center justify-center">
                        <div className="w-3 h-3 bg-gray-200/50 rounded-full" />
                    </div>
                    {[0, 72, 144, 216, 288].map(deg => (
                        <div
                            key={deg}
                            className="absolute top-0 left-1/2 -translate-x-1/2 w-[5px] h-full"
                            style={{ transform: `rotate(${deg}deg)` }}
                        >
                            <div
                                className="w-full h-full"
                                style={{ background: 'radial-gradient(ellipse at center, rgba(200,200,200,0.3) 0%,rgba(200,200,200,0) 70%)' }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// 卡带颜色配置
const cassetteStyles = [
    // 经典黑色卡带
    {
        body: 'bg-gradient-to-b from-gray-900 to-black',
        border: 'border-gray-700/80',
        label: 'bg-gray-100',
        labelBorder: 'border-gray-300',
        text: 'text-gray-600',
        subText: 'text-gray-600',
        screws: 'bg-gray-800 border-gray-600',
        window: 'bg-gray-900/30',
        windowBorder: 'border-gray-700/70'
    },
    // 透明蓝色卡带
    {
        body: 'bg-gradient-to-b from-blue-200/90 to-blue-300/90',
        border: 'border-blue-400/60',
        label: 'bg-white/95',
        labelBorder: 'border-blue-300',
        text: 'text-blue-900',
        subText: 'text-blue-800/80',
        screws: 'bg-blue-800 border-blue-600',
        window: 'bg-blue-800/20',
        windowBorder: 'border-blue-500/60'
    },
    // 透明红色卡带
    {
        body: 'bg-gradient-to-b from-red-200/90 to-red-300/90',
        border: 'border-red-400/60',
        label: 'bg-white/95',
        labelBorder: 'border-red-300',
        text: 'text-red-900',
        subText: 'text-red-800/80',
        screws: 'bg-red-800 border-red-600',
        window: 'bg-red-800/20',
        windowBorder: 'border-red-500/60'
    },
    // 透明绿色卡带
    {
        body: 'bg-gradient-to-b from-green-200/90 to-green-300/90',
        border: 'border-green-400/60',
        label: 'bg-white/95',
        labelBorder: 'border-green-300',
        text: 'text-green-900',
        subText: 'text-green-800/80',
        screws: 'bg-green-800 border-green-600',
        window: 'bg-green-800/20',
        windowBorder: 'border-green-500/60'
    },
    // 烟灰色卡带
    {
        body: 'bg-gradient-to-b from-gray-400/90 to-gray-500/90',
        border: 'border-gray-500/60',
        label: 'bg-gray-100',
        labelBorder: 'border-gray-400',
        text: 'text-gray-900',
        subText: 'text-gray-800/80',
        screws: 'bg-gray-700 border-gray-500',
        window: 'bg-gray-700/30',
        windowBorder: 'border-gray-600/70'
    },
    // 透明紫色卡带
    {
        body: 'bg-gradient-to-b from-purple-200/90 to-purple-300/90',
        border: 'border-purple-400/60',
        label: 'bg-white/95',
        labelBorder: 'border-purple-300',
        text: 'text-purple-900',
        subText: 'text-purple-800/80',
        screws: 'bg-purple-800 border-purple-600',
        window: 'bg-purple-800/20',
        windowBorder: 'border-purple-500/60'
    },
    // 金色卡带
    {
        body: 'bg-gradient-to-b from-yellow-200/90 to-yellow-300/90',
        border: 'border-yellow-400/60',
        label: 'bg-yellow-50',
        labelBorder: 'border-yellow-400',
        text: 'text-yellow-900',
        subText: 'text-yellow-800/80',
        screws: 'bg-yellow-800 border-yellow-600',
        window: 'bg-yellow-800/20',
        windowBorder: 'border-yellow-500/60'
    },
    // 橙色卡带
    {
        body: 'bg-gradient-to-b from-orange-200/90 to-orange-300/90',
        border: 'border-orange-400/60',
        label: 'bg-white/95',
        labelBorder: 'border-orange-300',
        text: 'text-orange-900',
        subText: 'text-orange-800/80',
        screws: 'bg-orange-800 border-orange-600',
        window: 'bg-orange-800/20',
        windowBorder: 'border-orange-500/60'
    }
];

const CassetteContent = ({
    currentTrack,
    leftRadius,
    rightRadius,
    animationClass,
    animationStyle,
    animationState
}: {
    currentTrack: any;
    leftRadius: number;
    rightRadius: number;
    animationClass: string;
    animationStyle: React.CSSProperties;
    animationState: 'entering' | 'stable' | 'exiting' | 'empty';
}) => {
    // 根据轨道ID生成一致的颜色样式
    const getCassetteStyle = () => {
        if (!currentTrack?.id) return cassetteStyles[0];

        // 使用轨道ID生成稳定的哈希值
        let hash = 0;
        for (let i = 0; i < currentTrack.id.length; i++) {
            const char = currentTrack.id.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 转换为32位整数
        }

        const index = Math.abs(hash) % cassetteStyles.length;
        return cassetteStyles[index];
    };

    const style = getCassetteStyle();

    // 根据动画状态设置不同的样式
    const getAnimationClasses = () => {
        switch (animationState) {
            case 'entering':
                return 'animate-cassette-enter';
            case 'exiting':
                return 'animate-cassette-exit';
            case 'stable':
                return '';
            case 'empty':
                return 'opacity-0';
            default:
                return '';
        }
    };

    return (
        <div className={`w-full h-full ${style.body} rounded-md p-2 flex flex-col justify-between relative shadow-inner border ${style.border} ${getAnimationClasses()} z-20 bg-opacity-100`}>
            <div className="h-[23%] relative">
                <div className={`absolute inset-x-6 top-1 h-4/5 ${style.label} border ${style.labelBorder} flex items-center gap-1 px-1 shadow-inner `}>
                    {/* faint blue lines behind text */}
                    <div className="absolute inset-0 flex flex-col justify-evenly px-1 opacity-25 pointer-events-none">
                        <div className="w-full h-px bg-blue-300" />
                        <div className="w-full h-px bg-blue-300" />
                        <div className="w-full h-px bg-blue-300" />
                    </div>

                    {/* cover art */}
                    {/* <div className="absolute flex-shrink-0 w-7 h-7 sm:w-9 sm:h-9 bg-gray-200  rounded-sm flex items-center justify-center shadow-inner relative z-10">
                        {currentTrack?.coverUrl ? (
                            <img
                                src={currentTrack.coverUrl}
                                alt="Album Art"
                                className="w-full h-full object-cover rounded-sm"
                            />
                        ) : (
                            <Icon name="musical-note" className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-600" />
                        )}
                    </div> */}

                    {/* track text */}
                    <div className="flex-grow flex flex-col justify-center leading-tight overflow-hidden relative z-10 pl-1 sm:pl-2">
                        <h2
                            className={`jason-hand-writing-6p font-bold ${style.text} truncate text-center tracking-wider ${currentTrack?.title && /[\u4e00-\u9fff]/.test(currentTrack.title)
                                    ? 'text-[32px] sm:text-[36px]' // 中文
                                    : 'text-[22px] sm:text-[30px]' // 英文或其他
                                }`}
                            title={currentTrack?.title || 'No Track Selected'}
                        >
                            {currentTrack?.title || 'No Track Selected'}
                        </h2>

                    </div>

                </div>
            </div>

            {/* Middle spools */}
            <div className={`h-[45%] ${style.window} relative flex items-center justify-around p-1 border-y ${style.windowBorder} shadow-inner`}>
                <Spool tapeRadius={leftRadius} animationClass={animationClass} animationStyle={animationStyle} />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-6 bg-gray-500/50 border border-gray-600/50" />
                <Spool tapeRadius={rightRadius} animationClass={animationClass} animationStyle={animationStyle} />
            </div>

            {/* Bottom text */}
            <div className="h-[20%] relative flex items-center justify-between px-3">
                <p className={`font-mono text-xs ${style.text} font-bold opacity-80`}>TYPE I(NORMAL)POSITION</p>
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full border border-gray-500 bg-gray-300 shadow-inner" />
                    <p className={`font-mono text-xs ${style.text} font-bold opacity-80`}>C-90</p>
                </div>
            </div>

            {/* Screw holes */}
            {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map(pos => (
                <div
                    key={pos}
                    className={`absolute ${pos} w-2 h-2 ${style.screws} rounded-full shadow-inner border-t ${style.screws.split(' ')[1]}`}
                />
            ))}
            {/* Artist tape label (固定在磁带右下角)
            {currentTrack?.artist && (
                <div
                    className="
      absolute 
      top-8 right-3
      rotate-[-35deg]
      px-3 py-1 
      text-[9px] sm:text-[11px] 
      font-mono font-semibold 
      tracking-wide
      bg-gradient-to-br from-gray-100 to-gray-200
      border border-gray-400
      rounded-sm
      shadow-md
      text-gray-800
      select-none
      opacity-90
      z-20
    "
                >
                    {currentTrack.artist}
                </div>
            )} */}
        </div>
    );
};

// Persistent background component
const CassettePlayerBackground = () => (
    <div className="absolute inset-0 z-0">
        {/* 卡带机内部背景 */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-700 to-gray-800 rounded-md shadow-inner z-0">
            {/* 左右卷轴孔位 - 对应图片中的两个圆形孔 */}
            <div className="absolute top-1/2 left-[20%] -translate-y-1/2 w-16 h-16 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 shadow-inset-deep border-2 border-gray-500 z-0">
                {/* 卷轴轴心 */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gray-400 shadow-md z-0">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gray-300 z-0" />
                </div>
            </div>

            <div className="absolute top-1/2 right-[20%] -translate-y-1/2 w-16 h-16 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 shadow-inset-deep border-2 border-gray-500 z-0">
                {/* 卷轴轴心 */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gray-400 shadow-md z-0">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gray-300 z-0" />
                </div>
            </div>

            {/* 磁带导向柱 */}
            <div className="absolute bottom-[30%] left-[35%] w-2 h-4 bg-gradient-to-b from-gray-300 to-gray-500 rounded-full shadow-sm z-0" />
            <div className="absolute bottom-[30%] right-[35%] w-2 h-4 bg-gradient-to-b from-gray-300 to-gray-500 rounded-full shadow-sm z-0" />

            {/* 磁带路径指示线 */}
            <div className="absolute bottom-[32%] left-[37%] right-[37%] h-px bg-gray-400/30 z-0" />

            {/* 机械细节装饰 */}
            <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-gray-600 shadow-inner border border-gray-500/50 z-0">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-gray-400 z-0" />
            </div>
            <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-gray-600 shadow-inner border border-gray-500/50 z-0">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-gray-400 z-0" />
            </div>

            {/* 顶部磁带槽开口 */}
            <div className="absolute top-0 left-[15%] right-[15%] h-2 bg-gradient-to-b from-black/50 to-transparent rounded-b-lg z-0" />

            {/* 底部细节线条 */}
            <div className="absolute bottom-1 left-4 right-4 h-px bg-gray-500/30 z-0" />
        </div>
    </div>
);

export const CassetteWindow = ({ status, reduceMotion, currentTime, duration }: CassetteWindowProps) => {
    const { currentTrack } = usePlayer();
    const [animationState, setAnimationState] = useState<'entering' | 'stable' | 'exiting' | 'empty'>('empty');
    const [displayTrack, setDisplayTrack] = useState(currentTrack);
    const previousTrackIdRef = useRef<string | null>(null);
    const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // 监听轨道变化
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

    // 清理定时器
    useEffect(() => {
        return () => {
            if (animationTimeoutRef.current) {
                clearTimeout(animationTimeoutRef.current);
            }
        };
    }, []);

    // tape radius calculation
    const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;
    const HUB_RADIUS = 12;
    const MAX_RADIUS = 36;
    const totalTapeArea = MAX_RADIUS * MAX_RADIUS - HUB_RADIUS * HUB_RADIUS;
    const rightTapeArea = progress * totalTapeArea;
    const leftTapeArea = (1 - progress) * totalTapeArea;
    const rightRadius = Math.sqrt(rightTapeArea + HUB_RADIUS * HUB_RADIUS);
    const leftRadius = Math.sqrt(leftTapeArea + HUB_RADIUS * HUB_RADIUS);

    // animation settings
    const isPlaying = status === 'playing' || status === 'loading';
    const animationPlayState = isPlaying ? 'running' : 'paused';
    const animationStyle: React.CSSProperties = { animationPlayState };
    const spoolAnimationClass = !reduceMotion && isPlaying ? 'animate-spin-slow' : '';

    return (
        <div className="relative aspect-[1.6/1] bg-gray-800 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:1rem_1rem] rounded-lg shadow-inset-deep p-2 flex items-center justify-around overflow-hidden border border-black/50">
            {/* 添加自定义 CSS 动画样式 */}
            <style jsx>{`
                @keyframes cassette-enter {
                    0% {
                        transform: translateX(-150%) scale(1.3) rotateY(-15deg);
                        opacity: 0.8;
                    }
                    60% {
                        transform: translateX(-10%) scale(1.05) rotateY(-3deg);
                        opacity: 0.95;
                    }
                    100% {
                        transform: translateX(0) scale(1) rotateY(0deg);
                        opacity: 1;
                    }
                }
                
                @keyframes cassette-exit {
                    0% {
                        transform: translateX(0) scale(1) rotateY(0deg);
                        opacity: 1;
                    }
                    40% {
                        transform: translateX(10%) scale(1.05) rotateY(3deg);
                        opacity: 0.95;
                    }
                    100% {
                        transform: translateX(150%) scale(1.3) rotateY(15deg);
                        opacity: 0.8;
                    }
                }
                
                .animate-cassette-enter {
                    animation: cassette-enter 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                }
                
                .animate-cassette-exit {
                    animation: cassette-exit 0.4s cubic-bezier(0.55, 0.055, 0.675, 0.19) forwards;
                }
            `}</style>

            {/* Background - only visible when no cassette */}
            {(!displayTrack || animationState === 'empty') && (
                <CassettePlayerBackground />
            )}

            {/* Cassette content layer - only visible when there's a track */}
            {displayTrack && animationState !== 'empty' && (
                <div className="absolute inset-2">
                    <CassetteContent
                        currentTrack={displayTrack}
                        leftRadius={leftRadius}
                        rightRadius={rightRadius}
                        animationClass={spoolAnimationClass}
                        animationStyle={animationStyle}
                        animationState={animationState}
                    />
                </div>
            )}
        </div>
    );
};