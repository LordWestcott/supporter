export const AuthLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="min-h-svh min-w-screen h-full flex flex-col items-center justify-center">
            {children}
        </div>
    )
}

