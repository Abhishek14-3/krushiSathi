import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onAddToCart?: () => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const price = (product.price / 100).toFixed(2);

  return (
    <Card className="overflow-hidden" data-testid={`card-product-${product.id}`}>
      <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
        )}
      </div>
      <CardHeader className="p-4 space-y-1">
        <h3 className="text-lg font-medium line-clamp-1" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {product.description}
        </p>
      </CardHeader>
      <CardFooter className="p-4 pt-0 flex items-center justify-between gap-4">
        <p className="text-xl font-semibold text-primary" data-testid={`text-price-${product.id}`}>
          ₹{price}
        </p>
        {onAddToCart && (
          <Button onClick={onAddToCart} size="sm" data-testid={`button-add-to-cart-${product.id}`}>
            Add
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
