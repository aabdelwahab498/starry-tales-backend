-- CreateEnum
CREATE TYPE "OrderKind" AS ENUM ('store', 'saas');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('instapay', 'vodafone_cash', 'bank_transfer', 'online_gateway');

-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('manual', 'paymob', 'stripe');

-- AlterTable Order
ALTER TABLE "Order" ADD COLUMN "kind" "OrderKind" NOT NULL DEFAULT 'store';
ALTER TABLE "Order" ADD COLUMN "notes" TEXT;

-- AlterTable OrderItem
ALTER TABLE "OrderItem" ALTER COLUMN "productId" DROP NOT NULL;
ALTER TABLE "OrderItem" ADD COLUMN "lineLabel" TEXT;

-- AlterTable Payment
ALTER TABLE "Payment" ADD COLUMN "method" "PaymentMethod";
ALTER TABLE "Payment" ADD COLUMN "provider" "PaymentProvider" NOT NULL DEFAULT 'manual';
ALTER TABLE "Payment" ADD COLUMN "metadata" JSONB;

UPDATE "Payment" SET "provider" = 'paymob' WHERE "paymobOrderId" IS NOT NULL;
UPDATE "Payment" SET "method" = 'online_gateway' WHERE "paymobOrderId" IS NOT NULL;
