var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
export const profileMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { getUserProfileInfo } = yield import("../profiles/profiles.services.js");
    const { id } = req.user;
    if (!id) {
        return res.status(400).json({ message: "User ID is required" });
    }
    const profile = yield getUserProfileInfo(id);
    if (!profile) {
        return res.status(404).json({ message: "Profile not found." });
    }
    req.profile = profile;
    next();
});
