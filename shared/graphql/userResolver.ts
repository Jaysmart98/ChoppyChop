import { GraphQLError } from "graphql";
import bcrypt from "bcryptjs";
import userModel from "@/shared/database/model/user.model";
import { createToken } from "@/shared/lib/auth";

export const userResolvers = {
  Query: {
    me: async (_: any, __: any, context: any) => {
      if (!context.user) throw new GraphQLError("Not authenticated");
      return await userModel.findById(context.user.id);
    },
    getUser: async (_: any, { id }: { id: string }, context: any) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated");
      }
    
      if (context.user.role !== "admin") {
        throw new GraphQLError("Access denied. Admin only.");
      }
    
      const user = await userModel.findById(id);
    
      if (!user) {
        throw new GraphQLError("User not found");
      }
    
      return user;
    },
  },

  Mutation: {
    registerUser: async (_: any, { input }: any) => {
      const { name, email, phone, password, role } = input;

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await userModel.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        throw new GraphQLError("User already exists");
      }

      const allowedRoles = ["customer", "vendor", "rider"];
      const selectedRole = role || "customer";

      if (!allowedRoles.includes(selectedRole)) {
        throw new GraphQLError("Invalid account role");
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await userModel.create({
        name,
        email: normalizedEmail,
        phone,
        password: hashedPassword,
        role: selectedRole,
      });

      const token = await createToken({
        id: user._id.toString(),
        role: user.role,
      });

      return { token, user };
    },


    login: async (_: any, { input }: any) => {
      const { email, password } = input;
      const normalizedEmail = email.trim().toLowerCase();
      const user = await userModel.findOne({
      email: normalizedEmail,
      });
      if (!user) throw new GraphQLError("Invalid credentials");
      
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new GraphQLError("Invalid credentials");

      const token = await createToken({ id: user._id.toString(), role: user.role });
      return { token, user };
    },

    updateProfile: async (_: any, { input }: any, context: any) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated");
      }
    
      const updatedUser = await userModel.findByIdAndUpdate(
        context.user.id,
        { $set: input },
        { new: true, runValidators: true }
      );
    
      if (!updatedUser) {
        throw new GraphQLError("User not found");
      }
    
      return updatedUser;
    },
  },
};