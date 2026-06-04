export declare class RequestOtpDto {
    email: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RefreshDto {
    refreshToken: string;
}
export declare class RegisterDto {
    restaurantName: string;
    email: string;
    password: string;
    address: string;
    city: string;
    phone: string;
    businessType: "cafe" | "milk_tea" | "restaurant";
    otp: string;
}
export declare class PublicOrderItemDto {
    menuItemId: number;
    quantity: number;
    note?: string;
}
export declare class CreatePublicOrderDto {
    customerNote?: string;
    status?: "pending" | "paid";
    items: PublicOrderItemDto[];
}
export declare class UpdateStatusDto {
    status: string;
}
export declare class CreateTableDto {
    tableCode: string;
    displayName: string;
    seats: number;
}
export declare class UpdateTableDto {
    status?: string;
    displayName?: string;
    seats?: number;
}
export declare class CreateMenuDto {
    name: string;
    description?: string;
    price: number;
    isAvailable: boolean;
}
export declare class UpdateMenuDto {
    name?: string;
    description?: string;
    price?: number;
    isAvailable?: boolean;
}
export declare class CreateDeviceDto {
    deviceCode: string;
    deviceName: string;
    deviceType: string;
    tableId?: number | null;
    batteryPercent?: number;
}
export declare class UpdateDeviceDto {
    deviceName?: string;
    deviceType?: string;
    status?: string;
    tableId?: number | null;
    batteryPercent?: number;
}
export declare class UpdateSettingsDto {
    name?: string;
    address?: string;
    phone?: string;
    qrBankName?: string;
    qrBankAccountName?: string;
    qrBankAccountNumber?: string;
    qrPaymentPrefix?: string;
    paymentMode?: "prepaid" | "postpaid" | "both";
    slug?: string;
    plan?: string;
    planExpiresAt?: string | null;
    id?: number;
}
export declare class UpgradePlanDto {
    planName: string;
    durationMonths: number;
}
export declare class ChangePasswordRequestDto {
    currentPassword: string;
    newPassword: string;
}
export declare class ChangePasswordVerifyDto {
    otp: string;
    currentPassword: string;
    newPassword: string;
}
export declare class CreateStaffDto {
    fullName: string;
    email: string;
    password: string;
    role?: string;
}
