import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Cpu, Zap, Activity, Check, AlertCircle, Play, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import GdsiiViewer from './components/GdsiiViewer';
import { mockChipData } from './mockChipData';

// --- Utilities ---
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const BANNER = `
 ███████╗██╗   ██╗██████╗ ██╗  ██╗ █████╗ ██████╗ 
 ╚══███╔╝╚██╗ ██╔╝██╔══██╗██║  ██║██╔══██╗██╔══██╗
   ███╔╝  ╚████╔╝ ██████╔╝███████║███████║██████╔╝
  ███╔╝    ╚██╔╝  ██╔═══╝ ██╔══██║██╔══██║██╔══██╗
 ███████╗   ██║   ██║     ██║  ██║██║  ██║██║  ██║
 ╚══════╝   ╚═╝   ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝
                    MINI v0.1.0          
`;

// --- Components ---

const StatusBadge = ({ type, children }) => {
    const colors = {
        info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
        success: 'bg-green-500/10 text-green-400 border-green-500/20',
        warning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
        error: 'bg-red-500/10 text-red-400 border-red-500/20',
        neutral: 'bg-gray-700/30 text-gray-400 border-gray-600/30'
    };
    return (
        <span className={clsx("px-2 py-0.5 rounded text-xs border font-medium", colors[type] || colors.neutral)}>
            {children}
        </span>
    );
};

const Spinner = () => (
    <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className="inline-block"
    >
        <div className="w-4 h-4 border-2 border-t-transparent border-accent rounded-full" />
    </motion.div>
);

const ProgressBar = ({ progress, label }) => (
    <div className="w-full max-w-md my-2">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>{label}</span>
            <span>{Math.min(100, Math.round(progress))}%</span>
        </div>
        <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-accent"
            />
        </div>
    </div>
);

// --- Main App ---

export default function App() {
    const [input, setInput] = useState('');
    const [history, setHistory] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const scrollRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        // Initial welcome message
        if (history.length === 0) {
            setHistory([
                { type: 'banner', content: BANNER },
                { type: 'system', content: 'Welcome to ZypharMini. An agentic EDA environment.' },
                { type: 'system', content: 'Type "help" to see available commands.' },
            ]);
        }
    }, []);

    useEffect(() => {
        // Auto scroll to bottom
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history, input]);

    // Focus input on click
    useEffect(() => {
        const handleClick = () => inputRef.current?.focus();
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    const handleCommand = async (cmdString) => {
        const trimmed = cmdString.trim();
        if (!trimmed) return;

        // Add command to history
        const commandEntry = { type: 'command', content: trimmed };
        setHistory(prev => [...prev, commandEntry]);
        setInput('');
        setIsProcessing(true);

        const [cmd, ...args] = trimmed.split(' ');

        try {
            await processCommand(cmd, args);
        } catch (e) {
            setHistory(prev => [...prev, { type: 'error', content: `Error: ${e.message}` }]);
        } finally {
            setIsProcessing(false);
        }
    };

    const processCommand = async (cmd, args) => {
        await delay(300); // Simulate latency

        switch (cmd.toLowerCase()) {
            case 'help':
                setHistory(prev => [...prev, {
                    type: 'component',
                    component: (
                        <div className="grid grid-cols-[120px_1fr] gap-2 text-sm text-gray-300 my-2 bg-gray-900/50 p-4 rounded border border-gray-800">
                            <span className="text-accent font-bold">design</span> <span>Full agentic chip design flow (Verilog to GDSII)</span>
                            <span className="text-accent font-bold">synth</span> <span>Run logic synthesis on a design</span>
                            <span className="text-accent font-bold">place</span> <span>Execute global placement</span>
                            <span className="text-accent font-bold">route</span> <span>Detailed routing</span>
                            <span className="text-accent font-bold">layout</span> <span>Visualize physical GDSII layout</span>
                            <span className="text-accent font-bold">agent</span> <span>Start autonomous optimization loop</span>
                            <span className="text-accent font-bold">status</span> <span>Check toolchain status</span>
                            <span className="text-accent font-bold">clear</span> <span>Clear terminal history</span>
                        </div>
                    )
                }]);
                break;

            case 'clear':
                setHistory([]);
                break;

            case 'status':
                setHistory(prev => [...prev, {
                    type: 'component',
                    component: (
                        <div className="flex gap-4 my-2">
                            <div className="border border-gray-700 bg-gray-800/50 p-3 rounded w-48">
                                <div className="flex items-center gap-2 mb-2 text-gray-400">
                                    <Cpu size={16} /> <span>Yosys</span>
                                </div>
                                <StatusBadge type="success">Connected (v0.33)</StatusBadge>
                            </div>
                            <div className="border border-gray-700 bg-gray-800/50 p-3 rounded w-48">
                                <div className="flex items-center gap-2 mb-2 text-gray-400">
                                    <Layers size={16} /> <span>OpenROAD</span>
                                </div>
                                <StatusBadge type="success">Ready</StatusBadge>
                            </div>
                            <div className="border border-gray-700 bg-gray-800/50 p-3 rounded w-48">
                                <div className="flex items-center gap-2 mb-2 text-gray-400">
                                    <Zap size={16} /> <span>Agent Core</span>
                                </div>
                                <StatusBadge type="info">Idle</StatusBadge>
                            </div>
                        </div>
                    )
                }]);
                break;

            case 'synth':
                await simulateProcess('Synthesizing RTL...', ['Reading Verilog...', 'Mapping to cells...', 'Optimizing logic...', 'Checking timing...']);
                setHistory(prev => [...prev, {
                    type: 'success',
                    content: 'Synthesis Complete. Setup Slack: 0.12ns (MET)'
                }]);
                break;

            case 'agent':
                await simulateProcess('Initializing Agent...', ['Loading context...', 'Analyzing constraints...', 'Generating candidates...'], 800);
                setHistory(prev => [...prev, {
                    type: 'component',
                    component: (
                        <div className="my-2 p-4 border border-accent/20 bg-accent/5 rounded relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-2 opacity-20">
                                <Activity size={40} />
                            </div>
                            <h3 className="text-accent font-bold flex items-center gap-2 mb-2">
                                <Zap size={16} /> Optimization Suggestion
                            </h3>
                            <p className="text-sm text-gray-300 mb-2">
                                The critical path in <code className="bg-black px-1 rounded">alu_decode</code> can be improved by pipelining the multiplier stage.
                            </p>
                            <div className="flex gap-2 text-xs">
                                <button className="bg-accent text-black px-3 py-1 rounded font-bold hover:opacity-90">Apply Fix</button>
                                <button className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-600">Ignore</button>
                            </div>
                        </div>
                    )
                }]);
                break;

            case 'layout':
                await simulateProcess('Rendering Layout...', ['Reading stream...', 'Extracting geometry...', 'Generating canvas buffers...']);
                setHistory(prev => [...prev, {
                    type: 'component',
                    component: <GdsiiViewer data={mockChipData} />
                }]);
                break;

            case 'design':
                // Full agentic chip design flow demo - 90 seconds total
                const designSpec = args.join(' ') || '8-element MAC array for AI inference';

                setHistory(prev => [...prev, { type: 'info', content: `Designing: "${designSpec}"` }]);
                await delay(2000);

                // Step 1: Generate Verilog (~18s)
                await simulateProcess('Generating Verilog...', [
                    'Analyzing design specification...',
                    'Extracting functional requirements...',
                    'Creating module hierarchy...',
                    'Generating INT8 input interfaces...',
                    'Building 8 parallel multipliers...',
                    'Constructing adder tree (3 stages)...',
                    'Adding pipeline registers...',
                    'Generating control FSM...',
                    'Writing mac_array.v...'
                ], 2000);
                setHistory(prev => [...prev, { type: 'success', content: 'RTL Generated: mac_array.v (8 parallel MACs)' }]);

                // Step 2: Verification (~20s)
                await delay(1500);
                await simulateProcess('Running Verification...', [
                    'Compiling testbench with iverilog...',
                    'Initializing VCD waveform capture...',
                    'Test 1: Dot product [1-8].[1,1,1,1,1,1,1,1]...',
                    'Expected: 36, Got: 36... PASS',
                    'Test 2: Uniform vectors [3,3,3,3,3,3,3,3].[2,2,2,2,2,2,2,2]...',
                    'Expected: 48, Got: 48... PASS',
                    'Test 3: Neural net inference pattern...',
                    'Expected: 160, Got: 160... PASS',
                    'Checking edge cases...',
                    'Verification complete.'
                ], 2000);
                setHistory(prev => [...prev, { type: 'success', content: 'Verification Complete: 3/3 tests passed' }]);

                // Step 3: Synthesis (~22s)
                await delay(1500);
                await simulateProcess('Synthesizing with Yosys...', [
                    'Reading Verilog source files...',
                    'Parsing module mac_array_8...',
                    'Running proc pass...',
                    'Running opt pass...',
                    'Running fsm pass...',
                    'Running memory pass...',
                    'Mapping to SKY130HD cell library...',
                    'Running ABC optimization (delay target)...',
                    'Technology mapping complete...',
                    'Writing synthesized netlist...',
                    'Reporting cell statistics...'
                ], 2000);
                setHistory(prev => [...prev, { type: 'success', content: 'Synthesis Complete: 2,568 cells mapped to SKY130HD' }]);

                // Step 4: Place & Route (~25s)
                await delay(1500);
                await simulateProcess('Running OpenROAD P&R...', [
                    'Loading SKY130HD tech LEF...',
                    'Loading standard cell LEF...',
                    'Reading synthesized netlist...',
                    'Initializing floorplan (150um x 150um)...',
                    'Creating IO pin placement...',
                    'Running global placement (density 0.3)...',
                    'Optimizing placement...',
                    'Running detailed placement...',
                    'Legalizing cell positions...',
                    'Running global routing...',
                    'Running detailed routing (TritonRoute)...',
                    'Checking DRC violations... 0 found',
                    'Generating GDSII stream...'
                ], 2000);
                setHistory(prev => [...prev, {
                    type: 'success',
                    content: 'P&R Complete: 21,438 um area, 78,310 um wire, 17,618 vias, 0 DRC'
                }]);

                // Step 5: Show GDSII
                await delay(2000);
                setHistory(prev => [...prev, { type: 'info', content: 'Rendering GDSII layout...' }]);
                await delay(2000);
                setHistory(prev => [...prev, {
                    type: 'component',
                    component: (
                        <div>
                            <div className="text-green-400 font-bold mb-2 flex items-center gap-2">
                                <Check size={16} /> CHIP DESIGN COMPLETE - Ready for tape-out
                            </div>
                            <GdsiiViewer data={mockChipData} />
                        </div>
                    )
                }]);
                break;

            case 'chat':
            case 'ask':
                // Send message to Claude via bridge
                const message = args.join(' ');
                if (!message) {
                    setHistory(prev => [...prev, { type: 'error', content: 'Usage: chat <your message>' }]);
                    break;
                }
                await sendToClaude(message);
                break;

            default:
                // Send any unknown command to Claude as a chat message
                const fullMessage = `${cmd} ${args.join(' ')}`.trim();
                await sendToClaude(fullMessage);
        }
    };

    const sendToClaude = async (message) => {
        const BRIDGE_URL = 'http://localhost:3000';

        // Show thinking indicator
        const thinkingId = Date.now();
        setHistory(prev => [...prev, {
            type: 'component',
            id: thinkingId,
            component: (
                <div className="my-2 flex items-center gap-2 text-gray-400">
                    <Spinner /> <span>ZypharGate is thinking...</span>
                </div>
            )
        }]);

        try {
            const res = await fetch(`${BRIDGE_URL}/api/message`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });

            const data = await res.json();

            // Remove thinking indicator and show response
            setHistory(prev => {
                const filtered = prev.filter(h => h.id !== thinkingId);

                if (data.status === 'completed' && data.response) {
                    return [...filtered, {
                        type: 'component',
                        component: (
                            <div className="my-2 p-4 border border-accent/30 bg-accent/5 rounded">
                                <div className="flex items-center gap-2 mb-2 text-accent font-bold">
                                    <Zap size={16} /> ZypharGate
                                </div>
                                {data.tool_calls && data.tool_calls.length > 0 && (
                                    <div className="mb-3 space-y-1">
                                        {data.tool_calls.map((tc, i) => (
                                            <div key={i} className="text-xs bg-gray-900 px-2 py-1 rounded flex items-center gap-2">
                                                <span className="text-green-400">[tool]</span>
                                                <span className="text-blue-400">{tc.tool}</span>
                                                <span className="text-gray-500">({Object.keys(tc.args || {}).join(', ')})</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="text-gray-300 whitespace-pre-wrap text-sm">
                                    {data.response}
                                </div>
                            </div>
                        )
                    }];
                } else {
                    return [...filtered, {
                        type: 'error',
                        content: data.error || 'Failed to get response'
                    }];
                }
            });

        } catch (error) {
            setHistory(prev => {
                const filtered = prev.filter(h => h.id !== thinkingId);
                return [...filtered, {
                    type: 'error',
                    content: `Connection error: ${error.message}`
                }];
            });
        }
    };

    const simulateProcess = async (title, steps, stepDelay = 500) => {
        // Add a progress component that we will update
        const id = Date.now();
        let currentStep = 0;

        // Helper to update the last history item if it matches our ID (simplified here by just adding new logs)
        // Actually, for a CLI feel, we just stream logs.

        setHistory(prev => [...prev, { type: 'info', content: title }]);

        for (const step of steps) {
            setHistory(prev => [...prev, { type: 'process_step', content: step }]);
            await delay(stepDelay);
        }
    };

    return (
        <div className="flex flex-col h-screen w-full bg-background text-sm p-4 relative font-mono selection:bg-white/20 selection:text-white">
            {/* Background decoration */}
            <div className="absolute inset-0 pointer-events-none opacity-5"
                style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }}
            />

            {/* Terminal Viewport */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto mb-16 custom-scrollbar relative z-10">
                <ul className="space-y-1 h-full">
                    {history.map((entry, idx) => {
                        const isFirstBanner = entry.type === 'banner' && idx === 0;
                        const hasStarted = history.some(e => e.type === 'command');

                        if (isFirstBanner) {
                            return (
                                <li key={idx} className={clsx(
                                    "transition-all duration-1000 ease-in-out",
                                    !hasStarted ? "fixed inset-0 flex flex-col items-center justify-center z-50 pointer-events-none" : "relative"
                                )}>
                                    <motion.pre
                                        layout
                                        initial={false}
                                        animate={{
                                            scale: !hasStarted ? 1.5 : 1,
                                            y: !hasStarted ? -20 : 0
                                        }}
                                        className="metallic-rainbow-text font-bold leading-none mb-6 mt-4 select-none animate-glow text-center"
                                    >
                                        {entry.content}
                                        {!hasStarted && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-gray-500 text-sm font-normal mt-8 tracking-[0.2em] uppercase animate-pulse"
                                            >
                                                Ready for EDA Evolution
                                            </motion.div>
                                        )}
                                    </motion.pre>
                                </li>
                            );
                        }

                        return (
                            <li key={idx} className={clsx(
                                "break-words transition-opacity duration-500",
                                !hasStarted && entry.type === 'system' ? "opacity-0" : "opacity-100"
                            )}>
                                {entry.type === 'system' && (
                                    <div className="text-gray-500 italic mb-1"># {entry.content}</div>
                                )}

                                {entry.type === 'command' && (
                                    <div className="flex items-center mt-4 mb-2">
                                        <span className="text-gray-500 mr-2">╭─</span>
                                        <span className="text-accent font-bold">zyphar@evo</span>
                                        <span className="text-gray-500 px-2">~/chip_designs</span>
                                        <div className="w-full border-t border-gray-800 h-px mx-2" />
                                        <span className="text-gray-700 text-xs">{new Date().toLocaleTimeString()}</span>
                                    </div>
                                )}

                                { /* Rest of the entry types... */}
                                {entry.type === 'command' && (
                                    <div className="flex items-center mb-2 pl-2">
                                        <span className="text-gray-500 mr-2">╰─○</span>
                                        <span className="text-foreground">{entry.content}</span>
                                    </div>
                                )}

                                {entry.type === 'output' && (
                                    <div className="pl-6 text-gray-300 whitespace-pre-wrap">{entry.content}</div>
                                )}

                                {entry.type === 'info' && (
                                    <div className="pl-6 text-blue-400 flex items-center gap-2">
                                        <AlertCircle size={14} /> {entry.content}
                                    </div>
                                )}

                                {entry.type === 'process_step' && (
                                    <div className="pl-10 text-gray-500 flex items-center gap-2 py-0.5">
                                        <div className="w-1 h-1 bg-gray-600 rounded-full" /> {entry.content}
                                    </div>
                                )}

                                {entry.type === 'success' && (
                                    <div className="pl-6 text-green-400 flex items-center gap-2 font-bold my-2">
                                        <Check size={16} /> {entry.content}
                                    </div>
                                )}

                                {entry.type === 'error' && (
                                    <div className="pl-6 text-red-500 flex items-center gap-2">
                                        <AlertCircle size={14} /> {entry.content}
                                    </div>
                                )}

                                {entry.type === 'component' && (
                                    <div className="pl-6">{entry.component}</div>
                                )}
                            </li>
                        );
                    })}

                    {isProcessing && (
                        <div className="pl-6 mt-2 flex items-center gap-2 text-accent">
                            <Spinner /> <span className="text-gray-500">Processing...</span>
                        </div>
                    )}
                </ul>
            </div>

            {/* Input Area */}
            <div className="fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur border-t border-gray-800 p-4 z-20">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleCommand(input); }}
                    className="max-w-screen-2xl mx-auto flex items-center relative"
                >
                    <span className="text-accent mr-2 absolute left-0 top-1/2 -translate-y-1/2">
                        <span className="opacity-50">❯</span>
                    </span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isProcessing}
                        className="w-full bg-transparent outline-none text-foreground pl-6 font-mono font-medium"
                        placeholder={isProcessing ? "Waiting for task..." : "Enter command..."}
                        autoFocus
                    />
                </form>
            </div>
        </div>
    );
}
