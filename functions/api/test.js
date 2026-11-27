export async function onRequest({ env }) {
  try {
    await env.DB.prepare("SELECT 1").first();

    return Response.json({
      success: true,
      message: "Соединение с базой данных работает!"
    });
  } catch (error) {
    return Response.json({
      success: false,
      message: "Ошибка подключения к базе данных"
    }, { status: 500 });
  }
}
