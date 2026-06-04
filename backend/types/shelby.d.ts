declare module "@shelby-protocol/sdk/node" {
    export class ShelbyNodeClient {
        constructor(config: { network: any; apiKey: string });
        upload(params: any): Promise<any>;
        get(id: string): Promise<any>;
    }
}