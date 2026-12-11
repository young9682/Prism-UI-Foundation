export declare const palettes: {
    readonly graphite: "Prism Graphite";
    readonly cloud: "Cloud Light";
    readonly sage: "Sage Studio";
    readonly midnight: "Midnight Terminal";
};
export type Palette = keyof typeof palettes;
export type Mode = 'dark' | 'light';
export type Appearance = Readonly<{
    palette: Palette;
    mode: Mode;
}>;
type Candidate = {
    palette?: unknown;
    mode?: unknown;
};
export declare const defaults: Appearance;
export declare function resolveAppearance(input: Candidate | null, fallback?: Appearance): Appearance;
export declare function applyAppearance(root: HTMLElement, appearance: Appearance): void;
export declare function appearanceURL(url: URL, appearance: Appearance): URL;
/** Bind an independent appearance to a browser document. Embedded previews use persistent=false. */
export declare function connect(root: HTMLElement, persistent?: boolean): {
    readonly current: Appearance;
    set(input: Partial<Appearance>): void;
    dispose(): void;
};
export {};
