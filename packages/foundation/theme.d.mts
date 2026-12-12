export declare const palettes: {
    readonly graphite: "Graphite";
    readonly cloud: "Cloud Light";
    readonly sage: "Sage Studio";
    readonly midnight: "Midnight Terminal";
    readonly kiln: "Kiln";
    readonly signal: "Signal";
    readonly twilight: "After Dark";
    readonly malachite: "Malachite";
};
export type Palette = keyof typeof palettes;
export declare const visualStyles: {
    readonly standard: {
        readonly name: "Standard";
        readonly zh: "标准";
        readonly description: "Original CloudOps surfaces, rounded panels and compact controls in light and dark.";
    };
    readonly swiss: {
        readonly name: "Swiss International";
        readonly zh: "瑞士国际主义";
        readonly description: "Follow the date column down the asymmetric grid to the ruled timetable.";
    };
    readonly romanticism: {
        readonly name: "Romanticism";
        readonly zh: "浪漫主义";
        readonly description: "A sweep of italic type meets a close, shadowed crop of the optical bench.";
    };
    readonly naturalism: {
        readonly name: "Naturalism";
        readonly zh: "自然主义";
        readonly description: "The full workbench and its caption lead into a field note beside the photograph.";
    };
    readonly modernism: {
        readonly name: "Modernism";
        readonly zh: "现代主义";
        readonly description: "The invitation, booking details and sessions each occupy a distinct rectangular module.";
    };
    readonly classicism: {
        readonly name: "Classicism";
        readonly zh: "古典主义";
        readonly description: "A centered serif invitation, oval photograph and paired rules share one axis.";
    };
    readonly 'art-deco': {
        readonly name: "Art Deco";
        readonly zh: "装饰艺术";
        readonly description: "Stepped corners, parallel rules and widely spaced capitals frame the invitation.";
    };
    readonly 'wabi-sabi': {
        readonly name: "Wabi-sabi";
        readonly zh: "日式侘寂";
        readonly description: "A small seal and an offset print leave a quiet margin around the invitation.";
    };
    readonly bauhaus: {
        readonly name: "Bauhaus";
        readonly zh: "包豪斯";
        readonly description: "A disc, a triangle and a solid date block anchor a geometric poster.";
    };
    readonly optical: {
        readonly name: "Optical Futurism";
        readonly zh: "光学未来主义";
        readonly description: "A spectral beam crosses a calibrated image. Session markers follow the selected time.";
    };
    readonly 'art-nouveau': {
        readonly name: "Art Nouveau";
        readonly zh: "新艺术运动";
        readonly description: "An arched photograph and curling iris stems frame a flowing serif title.";
    };
};
export type VisualStyle = keyof typeof visualStyles;
export declare function resolveStyle(input: unknown, fallback?: VisualStyle): VisualStyle;
export type Mode = 'dark' | 'light';
export declare const presets: {
    readonly standard: {
        readonly style: "standard";
        readonly palette: "graphite";
        readonly mode: "dark";
    };
    readonly cobalt: {
        readonly style: "swiss";
        readonly palette: "cloud";
        readonly mode: "light";
    };
    readonly dusk: {
        readonly style: "romanticism";
        readonly palette: "graphite";
        readonly mode: "dark";
    };
    readonly fern: {
        readonly style: "naturalism";
        readonly palette: "sage";
        readonly mode: "light";
    };
    readonly slate: {
        readonly style: "modernism";
        readonly palette: "graphite";
        readonly mode: "dark";
    };
    readonly ivory: {
        readonly style: "classicism";
        readonly palette: "cloud";
        readonly mode: "light";
    };
    readonly gilt: {
        readonly style: "art-deco";
        readonly palette: "midnight";
        readonly mode: "dark";
    };
    readonly clay: {
        readonly style: "wabi-sabi";
        readonly palette: "kiln";
        readonly mode: "light";
    };
    readonly signal: {
        readonly style: "bauhaus";
        readonly palette: "signal";
        readonly mode: "light";
    };
    readonly spectrum: {
        readonly style: "optical";
        readonly palette: "twilight";
        readonly mode: "dark";
    };
    readonly iris: {
        readonly style: "art-nouveau";
        readonly palette: "malachite";
        readonly mode: "dark";
    };
};
export type Preset = keyof typeof presets;
export declare function resolvePreset(value: unknown, fallback?: Preset): Preset;
export declare function fillPresetOptions(select: HTMLSelectElement): void;
export type Tone = 'brand' | 'good' | 'warn' | 'alert' | 'quiet';
export declare function percent(value: number): number;
export type Appearance = Readonly<{
    palette: Palette;
    mode: Mode;
    preset?: Preset;
}>;
type Candidate = {
    palette?: unknown;
    mode?: unknown;
    preset?: unknown;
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
