// Global type declarations for React stubs
declare global {
    namespace React {
        type FC<P = {}> = (props: P) => React.ReactElement | null;
        type ReactElement = any;
        type ReactNode = any;
        type Component<P, S> = any;
        type EffectCallback = () => void | (() => void);
        type CSSProperties = React.CSSProperties | any;
        type FormEvent<T> = any;
        type ChangeEvent<T> = { target: { value: string } };
        type Ref<T> = T | null;
    }
    
    namespace JSX {
        interface IntrinsicElements {
            [elemName: string]: any;
        }
        type Element = any;
        type ElementClass = any;
        interface ElementAttributeNameMap {
            [elemName: string]: any;
        }
    }
}

export {};

