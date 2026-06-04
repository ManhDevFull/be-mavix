import { Type } from "class-transformer";
import {
  IsArray,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsString,
  IsBoolean,
  Length,
  Matches,
  MinLength,
  ArrayMinSize,
  ValidateNested,
  Min,
  Max
} from "class-validator";

export class RequestOtpDto {
  @IsEmail()
  email!: string;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class RefreshDto {
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class RegisterDto {
  @IsString()
  @MinLength(2)
  restaurantName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  @IsNotEmpty()
  city!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsIn(["cafe", "milk_tea", "restaurant"])
  businessType!: "cafe" | "milk_tea" | "restaurant";

  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/)
  otp!: string;
}

export class PublicOrderItemDto {
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  menuItemId!: number;

  @IsNumber()
  @Min(1)
  @Max(99)
  @Type(() => Number)
  quantity!: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CreatePublicOrderDto {
  @IsOptional()
  @IsString()
  customerNote?: string;

  @IsOptional()
  @IsIn(["pending", "paid"])
  status?: "pending" | "paid";

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PublicOrderItemDto)
  items!: PublicOrderItemDto[];
}

export class UpdateStatusDto {
  @IsIn(["served"])
  @IsNotEmpty()
  status!: string;
}

export class CreateTableDto {
  @IsString()
  @IsNotEmpty()
  tableCode!: string;

  @IsString()
  @IsNotEmpty()
  displayName!: string;

  @IsNumber()
  @Type(() => Number)
  @Min(1)
  seats!: number;
}

export class UpdateTableDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @Type(() => Number)
  seats?: number;
}

export class CreateMenuDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  price!: number;

  @IsBoolean()
  @Type(() => Boolean)
  isAvailable!: boolean;
}

export class UpdateMenuDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  price?: number;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isAvailable?: boolean;
}

export class CreateDeviceDto {
  @IsString()
  @IsNotEmpty()
  deviceCode!: string;

  @IsString()
  @IsNotEmpty()
  deviceName!: string;

  @IsString()
  @IsNotEmpty()
  deviceType!: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  tableId?: number | null;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  batteryPercent?: number;
}

export class UpdateDeviceDto {
  @IsOptional()
  @IsString()
  deviceName?: string;

  @IsOptional()
  @IsString()
  deviceType?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  tableId?: number | null;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  batteryPercent?: number;
}

export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  qrBankName?: string;

  @IsOptional()
  @IsString()
  qrBankAccountName?: string;

  @IsOptional()
  @IsString()
  qrBankAccountNumber?: string;

  @IsOptional()
  @IsString()
  qrPaymentPrefix?: string;

  @IsOptional()
  @IsIn(["prepaid", "postpaid", "both"])
  paymentMode?: "prepaid" | "postpaid" | "both";

  // Allow these to be sent but they won't be updated in the service
  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  plan?: string;

  @IsOptional()
  @IsString()
  planExpiresAt?: string | null;

  @IsOptional()
  @IsNumber()
  id?: number;
}

export class UpgradePlanDto {
  @IsString()
  @IsNotEmpty()
  planName!: string;

  @IsNumber()
  @Type(() => Number)
  durationMonths!: number;
}

export class ChangePasswordRequestDto {
  @IsString()
  @IsNotEmpty()
  currentPassword!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  newPassword!: string;
}

export class ChangePasswordVerifyDto {
  @IsString()
  @IsNotEmpty()
  otp!: string;

  @IsString()
  @IsNotEmpty()
  currentPassword!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  newPassword!: string;
}

export class CreateStaffDto {
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsOptional()
  @IsIn(["staff", "manager"])
  role?: string;
}
