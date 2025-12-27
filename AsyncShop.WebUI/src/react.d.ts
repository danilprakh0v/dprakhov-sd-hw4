// Type stubs for React
declare module 'react' {
    export * from 'react';
    
    export const useState: any;
    export const useEffect: any;
    export const useCallback: any;
    export const useRef: any;
    export const useContext: any;
    export const Component: any;
    export const FC: any;
    export const StrictMode: any;
    export const createElement: any;
    
    export type ReactNode = any;
    export type ReactElement = any;
    export type ErrorInfo = any;
    export type FormEvent<T> = any;
    export type ChangeEvent<T> = any;
}

declare module 'react-dom' {
    export const createRoot: any;
}

declare module 'react-dom/client' {
    export const createRoot: any;
}

declare module 'react-feather' {
    export const CreditCard: any;
    export const RefreshCw: any;
    export const PlusCircle: any;
    export const LogIn: any;
    export const LogOut: any;
}

declare module 'react/jsx-runtime' {
    export * from 'react/jsx-runtime';
}

declare module '@microsoft/signalr' {
    export const HubConnectionBuilder: any;
    export const HubConnectionState: any;
    export const LogLevel: any;
    export type HubConnection = any;
}
