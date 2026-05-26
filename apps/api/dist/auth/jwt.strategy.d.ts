import { Strategy } from 'passport-jwt';
interface JwtPayload {
    sub: string;
    tenDangNhap: string;
    vaiTro: string;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    constructor();
    validate(payload: JwtPayload): {
        maTK: string;
        tenDangNhap: string;
        vaiTro: string;
    };
}
export {};
