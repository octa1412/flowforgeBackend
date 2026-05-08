import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { db } from "../db/mysql";

export async function register(
  req: Request,
  res: Response
) {
  try {

    const {
      email,
      password,
      role,
    } = req.body;

    const hashedPassword =
      await bcrypt.hash(password, 10);

    await (db as any).query(
      `
      INSERT INTO users
      (email, password, role)
      VALUES (?, ?, ?)
      `,
      [
        email,
        hashedPassword,
        role || "viewer",
      ]
    );

    res.json({
      success: true,
      message: "User registered",
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Register failed",
    });
  }
}

export async function login(
  req: Request,
  res: Response
) {
  try {

    const {
      email,
      password,
    } = req.body;

    const [rows]: any =
      await (db as any).query(
        `
        SELECT *
        FROM users
        WHERE email = ?
        `,
        [email]
      );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const user = rows[0];

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "1d",
      }
    );

    res.json({
      success: true,
      token,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
}