import { CartClient } from "./_components/cart-client";
import { ProductCard } from "@/components/shared/product-card";
import { getCartData, getRecommendedProducts } from "./_lib/queries";
import { verifySession } from "@/lib/auth/dal";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";

export default async function CartPage() {
	const [{ userId, isAuth }, recommended] = await Promise.all([
		verifySession(),
		getRecommendedProducts(),
	]);
	const { items } = await getCartData(userId ?? undefined);

	const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

	return (
		<>
			<div className="container-wide pt-10 md:pt-14">
				<PageHeader
					size="display"
					eyebrow={itemCount > 0 ? `${itemCount} ${itemCount === 1 ? "piece" : "pieces"}` : "Shopping bag"}
					title="Your bag"
				/>
			</div>

			<section className="container-wide py-10 md:py-14">
				<CartClient isAuthenticated={isAuth} />
			</section>

			{items.length > 0 && recommended.length > 0 && (
				<section className="editorial-spacing border-t">
					<div className="container-wide">
						<SectionHeading eyebrow="Before you go" title="You might also like" />
						<div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
							{recommended.map(
								(p: Parameters<typeof ProductCard>[0]["product"]) => (
									<ProductCard key={p.id} product={p} />
								),
							)}
						</div>
					</div>
				</section>
			)}
		</>
	);
}
