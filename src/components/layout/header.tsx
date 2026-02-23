import Link from "next/link";

import { auth } from "@/auth";
import { logoutAction } from "@/modules/auth/web/actions";

export async function Header() {
  const session = await auth();

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight text-zinc-900">
          Vapt Market
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/search" className="text-zinc-700 hover:text-zinc-900">
            Buscar
          </Link>
          <Link href="/cart" className="text-zinc-700 hover:text-zinc-900">
            Carrinho
          </Link>
          {session?.user && (
            <>
              <Link href="/account/orders" className="text-zinc-700 hover:text-zinc-900">
                Pedidos
              </Link>
              {(session.user.role === "SELLER" || session.user.role === "ADMIN") && (
                <Link href="/seller" className="text-zinc-700 hover:text-zinc-900">
                  Seller
                </Link>
              )}
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="text-zinc-700 hover:text-zinc-900">
                  Admin
                </Link>
              )}
              <form action={logoutAction}>
                <button type="submit" className="rounded-md bg-zinc-900 px-3 py-1.5 text-white">
                  Sair
                </button>
              </form>
            </>
          )}
          {!session?.user && (
            <>
              <Link href="/login" className="text-zinc-700 hover:text-zinc-900">
                Entrar
              </Link>
              <Link href="/signup" className="rounded-md bg-zinc-900 px-3 py-1.5 text-white">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

