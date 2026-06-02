export declare class MailService {
    private readonly logger;
    private readonly transporter;
    constructor();
    sendOtp(email: string, code: string): Promise<{
        deliveryMode: "smtp";
    }>;
}
