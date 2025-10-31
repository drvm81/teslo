'use client'

import { registerUser, login } from "@/actions";
import clsx from "clsx";
import Link from "next/link"
import { useState } from "react";
import { SubmitHandler, useForm } from 'react-hook-form'

interface FormInputs {
	name: string;
	email: string;
	password: string;
}

export const RegisterForm = () => {

	const [errorMessaje, setErrorMessaje] = useState('')
	const { register, handleSubmit, formState: { errors }, } = useForm<FormInputs>()

	const onSubmit: SubmitHandler<FormInputs> = async ({ name, email, password }) => {
		setErrorMessaje('');

		const respuest = await registerUser(name, email, password)

		if (!respuest.ok) {
			setErrorMessaje(respuest.messsage ?? 'Error al crear el usuario.')
			return;
		}

		await login(email, password)
		window.location.replace('/');
	}

	return (
		<form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
			{errors.name && <p className="text-red-500">{errors.name.message}</p>}
			<label htmlFor="nombre">Nombre completo</label>
			<input
				className={clsx("px-5 py-2 border bg-gray-200 rounded mb-5"
					, { 'border-red-500': errors.name }
				)}
				autoFocus
				{...register('name', { required: '* Campo obligatorio' })}
				type="text" />

			{errors.email && <p className="text-red-500">{errors.email.message}</p>}
			<label htmlFor="email">Email</label>
			<input
				className={clsx("px-5 py-2 border bg-gray-200 rounded mb-5"
					, { 'border-red-500': errors.email }
				)}
				{...register('email', { required: '* Correo es obligatorio', pattern: /^\S+@\S+$/i })}
				type="email" />

			{errors.password && <p className="text-red-500">{errors.password.message}</p>}
			<label htmlFor="password">Contraseña</label>
			<input
				className={clsx("px-5 py-2 border bg-gray-200 rounded mb-5"
					, { 'border-red-500': errors.password }
				)}
				{...register('password', { required: '* Campo obligatorio', minLength: 6, maxLength: 10 })}
				type="password" />

			<p className="text-red-500">{errorMessaje}</p>
			<button
				className="btn-primary">
				Crear cuenta
			</button>
			{/* divisor l ine */}
			<div className="flex items-center my-5">
				<div className="flex-1 border-t border-gray-500" />
				<div className="px-2 text-gray-800">O</div>
				<div className="flex-1 border-t border-gray-500" />
			</div>
			<Link
				href="/auth/login"
				className="btn-secondary text-center">
				Login
			</Link>
		</form>
	)
}
