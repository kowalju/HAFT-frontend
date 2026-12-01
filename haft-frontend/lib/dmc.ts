import raw from "./dmc.json";

export type Thread = {
    code: string;
    name: string;
    rgb: [number, number, number];
};

export const DMC_THREADS = raw as Thread[];