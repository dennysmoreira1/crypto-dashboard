/*
  Simple WebSocket client for Binance mini-ticker stream as a public example.
  Uses wss://stream.binance.com:9443/ws/{symbol}@miniTicker
*/

export type RealtimeMessageHandler = (msg: any) => void;

export class BinanceRealtimeClient {
    private socket: WebSocket | null = null;
    private readonly streamUrl: string;
    private readonly onMessage: RealtimeMessageHandler;
    private reconnectTimer: number | null = null;

    constructor(symbol: string, onMessage: RealtimeMessageHandler) {
        const lower = symbol.toLowerCase();
        this.streamUrl = `wss://stream.binance.com:9443/ws/${lower}@miniTicker`;
        this.onMessage = onMessage;
    }

    public connect(): void {
        this.cleanup();
        this.socket = new WebSocket(this.streamUrl);
        this.socket.addEventListener('message', (event) => {
            try {
                const data = JSON.parse(event.data as string);
                this.onMessage(data);
            } catch (err) {
                // ignore malformed messages
            }
        });
        this.socket.addEventListener('close', () => {
            this.scheduleReconnect();
        });
        this.socket.addEventListener('error', () => {
            this.scheduleReconnect();
        });
    }

    public disconnect(): void {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.close();
        }
        this.cleanup();
    }

    private scheduleReconnect(): void {
        if (this.reconnectTimer != null) return;
        this.reconnectTimer = window.setTimeout(() => {
            this.reconnectTimer = null;
            this.connect();
        }, 2000);
    }

    private cleanup(): void {
        if (this.reconnectTimer != null) {
            window.clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        if (this.socket) {
            this.socket.onclose = null;
            this.socket.onmessage = null;
            this.socket.onerror = null;
        }
    }
}



