<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    private function ok($data, $msg = 'Success', $meta = null)
    {
        $r = ['success' => true, 'message' => $msg, 'data' => $data, 'errors' => null];
        if ($meta) $r['meta'] = $meta;
        return response()->json($r);
    }

    private function fail($msg, $errors = null, $code = 400)
    {
        return response()->json(['success' => false, 'message' => $msg, 'data' => null, 'errors' => $errors], $code);
    }

    public function index(Request $request)
    {
        try {
            $notifications = Notification::where('user_id', Auth::id())
                ->orderBy('created_at', 'desc')
                ->paginate($request->get('per_page', 20));
            return $this->ok($notifications->items(), 'Notifications retrieved.', [
                'current_page' => $notifications->currentPage(),
                'total'        => $notifications->total(),
                'unread_count' => Notification::where('user_id', Auth::id())->where('is_read', 0)->count(),
            ]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch notifications.', $e->getMessage(), 500);
        }
    }

    public function markRead($id)
    {
        try {
            $notification = Notification::where('user_id', Auth::id())->findOrFail($id);
            $notification->update(['is_read' => 1]);
            return $this->ok($notification, 'Notification marked as read.');
        } catch (\Exception $e) {
            return $this->fail('Failed to mark notification.', $e->getMessage(), 500);
        }
    }

    public function markAllRead()
    {
        try {
            Notification::where('user_id', Auth::id())->where('is_read', 0)->update(['is_read' => 1]);
            return $this->ok(null, 'All notifications marked as read.');
        } catch (\Exception $e) {
            return $this->fail('Failed to mark notifications.', $e->getMessage(), 500);
        }
    }

    public function unreadCount()
    {
        try {
            $count = Notification::where('user_id', Auth::id())->where('is_read', 0)->count();
            return $this->ok(['unread_count' => $count]);
        } catch (\Exception $e) {
            return $this->fail('Failed to fetch count.', $e->getMessage(), 500);
        }
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id'  => 'nullable|exists:users,id',
            'role'     => 'nullable|in:admin,manager,trainer,user',
            'title'    => 'required|string|max:200',
            'message'  => 'required|string',
            'type'     => 'sometimes|in:info,success,warning,error',
            'link'     => 'nullable|string|max:255',
        ]);
        try {
            if ($request->filled('user_id')) {
                Notification::create(['user_id' => $request->user_id, 'title' => $request->title, 'message' => $request->message, 'type' => $request->get('type', 'info'), 'link' => $request->link]);
            } elseif ($request->filled('role')) {
                $users = \App\Models\User::where('role', $request->role)->pluck('id');
                foreach ($users as $uid) {
                    Notification::create(['user_id' => $uid, 'title' => $request->title, 'message' => $request->message, 'type' => $request->get('type', 'info'), 'link' => $request->link]);
                }
            }
            return $this->ok(null, 'Notification(s) sent.', null);
        } catch (\Exception $e) {
            return $this->fail('Failed to send notification.', $e->getMessage(), 500);
        }
    }
}
