import bcrypt from 'bcrypt';

export const hashString = async (str: string, saltRounds: number = 10): Promise<string> => {
    const salt = await bcrypt.genSalt(saltRounds);
    return bcrypt.hash(str, salt);
};

export const verifyString = async (str: string, hashedStr: string): Promise<boolean> => {
    return bcrypt.compare(str, hashedStr);
};