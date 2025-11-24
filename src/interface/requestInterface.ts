import { Request } from "express";
import { UserInterface } from "./userInterface";

export interface CustomRequest extends Request {
	user?: UserInterface;
	mail?: string;
}
