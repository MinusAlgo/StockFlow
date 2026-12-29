<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table) {

            $table->id();

            $table->string('invoice_number')->unique();

            $table->foreignId('user_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->string('customer_name')->nullable();

            $table->decimal('subtotal', 18, 2);

            $table->decimal('discount', 18, 2)->default(0);

            $table->decimal('total', 18, 2);

            $table->decimal('amount_paid', 18, 2);

            $table->decimal('change_amount', 18, 2)->default(0);

            $table->string('payment_method')->default('cash');

            $table->timestamps();

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};
