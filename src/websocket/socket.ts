import { Server } from "socket.io";
import http from 'http';
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { RoleEnum } from "../enum/roleEnum";
import UserModel from "../models/userModel";
import config from "../config/config";

dotenv.config();
const secretKey = config.ACCESS_SECRET_KEY;

export function createSocket(server: http.Server) {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use(async (client, next) => {
    try {
      const token = client.handshake.query.token as string;
      if (!token) {
        return next(new Error("Authentication token is missing!"));
      }

      jwt.verify(token, secretKey!, async (error: any, decoded: any) => {
        if (error) {
          return next(new Error("Token verification failed!"));
        }

        const userId = decoded?.med__user__ssuid__;
        if (!userId) {
          return next(new Error("User ID not found in token!"));
        }

        const userData = await UserModel.findById(userId);
        if (!userData) {
          return next(new Error("User not found!"));
        }

        client.data.customId = userId;
        client.data.user = userData;

        next();
      });
    } catch (error) {
      if (error instanceof Error) {
        next(error);
      }
    }
  });

  io.on("connection", (client) => {
    const userData = client.data.user;
    client.on("placeOrder", () => {
      io.emit("orderPlaced");
    });
    client.on("acceptQuotation", (orderData) => {
      const targetId = orderData.data.data.pharmacist._id;
      const targetClient = Array.from(io.sockets.sockets.values()).find(
        (socket) => socket.data.customId === targetId
      );

      if (targetClient) {
        io.to(targetClient.id).emit("quotationAccepted", {
          data: orderData,
        });
      } else {
        console.log("Pharmacist not connected.");
      }
    });
  });
}
